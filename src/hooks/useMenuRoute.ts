import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getBusinessesWithMenus } from '../services/orderService'
import { resolveMenuRouteParam } from '../seo/businessSeo'

/** מזהה את עסק התפריט מסלאג קריא או ממזהה העסק, ומחזיר את הנתיב הקנוני. */
export function useMenuRoute(routeParam: string | undefined) {
  const listingsQuery = useQuery({
    queryKey: ['businessesWithMenus'],
    queryFn: getBusinessesWithMenus,
  })

  return useMemo(() => {
    const resolved = resolveMenuRouteParam(routeParam, listingsQuery.data)
    return {
      businessId: resolved.businessId,
      slug: resolved.slug,
      canonicalPath: resolved.path,
      isResolving: listingsQuery.isLoading || resolved.status === 'loading',
      isMissing: !listingsQuery.isLoading && resolved.status === 'missing',
    }
  }, [routeParam, listingsQuery.data, listingsQuery.isLoading])
}
