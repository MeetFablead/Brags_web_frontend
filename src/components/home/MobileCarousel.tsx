import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Width for a direct child of the carousel: the fraction a six-column grid
 * would have given on a desktop and a three-column one on a tablet, so rows in
 * different sections line up. Children must not shrink, or the row collapses
 * to fit instead of scrolling.
 */
export const CAROUSEL_ITEM =
  'shrink-0 snap-start w-40 sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-5rem)/6)]'

/*
 * Hidden below `sm`: on a phone the row is swiped, and the arrows only sat on
 * top of the cards. From a tablet up, where there is no swipe, they stay.
 */
const ARROW_CLASS =
  'absolute top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white/95 text-slate-700 shadow-md transition hover:bg-white active:scale-95 sm:grid sm:h-9 sm:w-9'

interface MobileCarouselProps {
  label: string
  children: ReactNode
}

/**
 * A single row of cards that scrolls horizontally at every width, with
 * left/right navigation arrows. Six cards fill the row on a desktop, three on
 * a tablet; the rest are reached by scrolling rather than by wrapping onto a
 * second row, so a section stays one row tall however many items it holds.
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
      {/*
        An arrow is only drawn when there is something that way to scroll to.
        Shown disabled instead, it sat over the first card with nothing to do.
      */}
      {canScrollLeft && (
        <button
          type="button"
          onClick={() => scrollByDirection(-1)}
          aria-label={`Scroll ${label} left`}
          className={ARROW_CLASS + ' -left-2 sm:-left-3'}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      <div
        ref={scrollRef}
        onScroll={updateScrollButtons}
        className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:gap-4 sm:px-0"
      >
        {children}
      </div>

      {canScrollRight && (
        <button
          type="button"
          onClick={() => scrollByDirection(1)}
          aria-label={`Scroll ${label} right`}
          className={ARROW_CLASS + ' -right-2 sm:-right-3'}
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
