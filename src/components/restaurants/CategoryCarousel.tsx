import { useRef } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { BusinessWithMenu } from '../../services/orderService'

export type CategorySection = {
  id: string
  title: string
  businesses: BusinessWithMenu[]
  isSystem?: boolean
}

export function CategoryCarousel({
  section,
  renderCard,
}: {
  section: CategorySection
  renderCard: (b: BusinessWithMenu) => React.ReactNode
}) {
  const scrollRef = useRef<HTMLDivElement>(null)

  const scrollByAmount = (direction: 'next' | 'prev') => {
    const el = scrollRef.current
    if (!el) return
    const amount = Math.max(el.clientWidth * 0.8, 240)
    el.scrollBy({ left: direction === 'next' ? -amount : amount, behavior: 'smooth' })
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-3 sm:space-y-4"
      aria-label={section.title}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-xl text-vantix-fg sm:text-2xl">
            {section.title}
          </h2>
        </div>
        <div className="hidden gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scrollByAmount('prev')}
            aria-label="הקודם"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-vantix-cyan/25 bg-vantix-surface-raised text-vantix-fg-muted transition hover:border-vantix-cyan/40 hover:text-vantix-fg"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount('next')}
            aria-label="הבא"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-vantix-cyan/25 bg-vantix-surface-raised text-vantix-fg-muted transition hover:border-vantix-cyan/40 hover:text-vantix-fg"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex snap-x snap-mandatory items-stretch gap-3 overflow-x-auto py-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {section.businesses.map((b) => renderCard(b))}
      </div>
    </motion.section>
  )
}
