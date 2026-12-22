import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

interface MobileCarouselProps {
  label: string
  children: ReactNode
}

/**
 * Responsive six-column grid that scrolls horizontally on mobile with
 * left/right navigation arrows.
 */
export function MobileCarousel({ label, children }: MobileCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const updateScrollButtons = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    setCanScrollLeft(el.scrollLeft > 2)
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2)
  }, [])

  useEffect(() => {
    updateScrollButtons()
    const el = scrollRef.current
    if (!el) return

    const observer = new ResizeObserver(updateScrollButtons)
    observer.observe(el)
    return () => observer.disconnect()
  }, [children, updateScrollButtons])

  const scrollByDirection = (direction: -1 | 1) => {
    const el = scrollRef.current
    if (!el) return
    const distance = Math.max(el.clientWidth * 0.75, 172)
    el.scrollBy({ left: direction * distance, behavior: 'smooth' })
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => scrollByDirection(-1)}
        disabled={!canScrollLeft}
        aria-label={`Scroll ${label} left`}
        className="absolute top-1/2 -left-2 z-10 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white/95 text-slate-700 shadow-md transition hover:bg-white active:scale-95 disabled:pointer-events-none disabled:opacity-35 sm:hidden"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>

      <div
        ref={scrollRef}
        onScroll={updateScrollButtons}
        className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-6"
      >
        {children}
      </div>

      <button
        type="button"
        onClick={() => scrollByDirection(1)}
        disabled={!canScrollRight}
        aria-label={`Scroll ${label} right`}
        className="absolute top-1/2 -right-2 z-10 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white/95 text-slate-700 shadow-md transition hover:bg-white active:scale-95 disabled:pointer-events-none disabled:opacity-35 sm:hidden"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}
