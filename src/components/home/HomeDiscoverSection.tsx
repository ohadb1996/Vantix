import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import { useDiscoveryData } from '../../modules/discovery/hooks/useDiscoveryData'
import { useAuthSheet } from '../../context/AuthSheetContext'
import { WalletBalanceBanner } from '../wallet/WalletBalanceBanner'
import { DeliveryLocationBanner } from '../location/DeliveryLocationBanner'
import { CategoryCarousel } from '../restaurants/CategoryCarousel'
import { RestaurantCard } from '../cards/RestaurantCard'
import { useToast } from '../ui/Toast'
import { useBusinessLikes } from '../../hooks/useBusinessLikes'
import { useRestaurantCategories } from '../../hooks/useRestaurantCategories'
import { useCustomerRestaurantCatalog } from '../../hooks/useCustomerRestaurantCatalog'
import { ROUTES } from '../../constants/app'
import { haptic } from '../../lib/native'
import type { BusinessWithMenu } from '../../services/orderService'

const filtersSkeleton = new Array(6).fill(null)

/** Home widgets reused on the unified `/` page: filters, wallet, location, featured rail. */
export function HomeDiscoverSection() {
  const { data, isLoading } = useDiscoveryData()
  const filters = data?.filters ?? []
  const toast = useToast()
  const { openAuthSheet } = useAuthSheet()
  const { isLiked, toggleLike, togglingId, isLoggedIn } = useBusinessLikes()
  const { data: categories } = useRestaurantCategories()
  const {
    businesses,
    distanceKmByBusiness,
    deliveryFeeByBusiness,
    minDeliveryTotalByBusiness,
    savedAddresses,
    quoteLocationChoice,
    setQuoteLocationChoice,
    isResolvingQuoteLocation,
    quoteGeoUnavailable,
  } = useCustomerRestaurantCatalog(isLoggedIn)

  const featuredSection = useMemo(() => {
    if (!businesses?.length || !categories?.length) return null
    const byId = new Map(businesses.map((b) => [b.businessId, b]))
    const cat = categories.find((c) => c.name.includes('המועדפים של VANTIX'))
    if (!cat) return null
    const list = cat.businessIds.map((id) => byId.get(id)).filter((b): b is BusinessWithMenu => !!b)
    if (!list.length) return null
    return { id: cat.id, title: cat.name, businesses: list }
  }, [businesses, categories])

  const handleLike = async (businessId: string) => {
    if (!isLoggedIn) {
      toast.info('יש להתחבר כדי לסמן לייק')
      openAuthSheet('login', ROUTES.RESTAURANTS)
      return
    }
    void haptic.light()
    const result = await toggleLike(businessId)
    if (result === 'error') {
      toast.error('לא הצלחנו לעדכן את הלייק. נסו שוב.')
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-8 sm:py-8">
      <WalletBalanceBanner />
      <DeliveryLocationBanner
        choice={quoteLocationChoice}
        onChoiceChange={setQuoteLocationChoice}
        savedAddresses={savedAddresses}
        isResolving={isResolvingQuoteLocation}
        geoUnavailable={quoteGeoUnavailable}
      />

      {isLoading ? (
        <div className="flex flex-wrap gap-2">
          {filtersSkeleton.map((_, index) => (
            <span key={index} className="h-9 w-24 animate-pulse rounded-full bg-vantix-overlay/5" />
          ))}
        </div>
      ) : filters.length > 0 ? (
        <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
          {filters.map((filter) => (
            <Link
              key={filter.id}
              to={`${ROUTES.SEARCH}?f=${encodeURIComponent(filter.id)}`}
              onClick={() => void haptic.light()}
              className="rounded-full border border-vantix-cyan/20 bg-vantix-surface-raised px-4 py-2 text-xs font-semibold text-vantix-fg-muted transition hover:border-vantix-cyan/40 hover:text-vantix-fg"
            >
              {filter.label}
            </Link>
          ))}
        </div>
      ) : null}

      {featuredSection ? (
        <CategoryCarousel
          section={featuredSection}
          renderCard={(b) => {
            const menuPath = ROUTES.RESTAURANT_MENU(b.businessId)
            return (
              <Link
                key={b.businessId}
                to={menuPath}
                onClick={(event) => {
                  if (!isLoggedIn) {
                    event.preventDefault()
                    openAuthSheet('login', menuPath)
                  }
                }}
                className="block h-full w-[min(72vw,315px)] shrink-0 snap-start rounded-2xl px-1 py-2 outline-none focus-visible:ring-2 focus-visible:ring-vantix-cyan focus-visible:ring-offset-2 sm:w-[300px] sm:rounded-3xl"
              >
                <RestaurantCard
                  name={b.businessName}
                  eta="הזמנה ומשלוח"
                  distanceKm={distanceKmByBusiness[b.businessId]}
                  deliveryFee={deliveryFeeByBusiness[b.businessId]}
                  minDeliveryTotal={minDeliveryTotalByBusiness[b.businessId]}
                  address={b.pickupAddress ?? '—'}
                  heroImage={b.logoUrl ?? undefined}
                  tags={
                    b.cashbackPercent && b.cashbackPercent > 0 ? [`${b.cashbackPercent}% קאשבק`] : []
                  }
                  isLiked={isLiked(b.businessId)}
                  likeDisabled={togglingId === b.businessId}
                  onLikeClick={() => void handleLike(b.businessId)}
                  isClosed={b.isOpenNow === false}
                />
              </Link>
            )
          }}
        />
      ) : null}

      <div className="text-center sm:text-right">
        <Link to={ROUTES.RESTAURANTS} className="text-sm font-semibold text-vantix-cyan hover:underline">
          לכל המסעדות
        </Link>
      </div>
    </div>
  )
}
