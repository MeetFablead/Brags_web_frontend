import { cn } from '@/lib/cn'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

interface ScrollableRowProps {
  children: ReactNode
  /** Classes for the scrolling element itself, e.g. `flex gap-2`. */
  className?: string
  /** The scrolling element's tag. A list of chips should stay a `ul`. */
  as?: 'ul' | 'div' | 'nav'
  /** Names the row for assistive tech, since the arrows are a control pair. */
  label?: string
}

/** How much of the visible width one arrow press travels. */
const SCROLL_STEP_RATIO = 0.8

/** Ignore sub-pixel overflow: a row a fraction of a pixel too wide is not scrollable. */
const OVERFLOW_EPSILON = 2

/**
 * A horizontally scrolling row with arrow buttons at each end.
 *
 * ⚠ Why this exists: these rows are `overflow-x-auto no-scrollbar`. Hiding the
 * scrollbar is right for touch, where you swipe, but on a desktop it removes
 * the only affordance there was — a mouse wheel scrolls vertically, not
 * horizontally — so every chip past the right edge became unreachable. The
 * arrows restore that, and are `lg:` only because touch already works.
 *
 * The arrows appear only when the content actually overflows, and each one
 * hides at the end it would scroll past, so a row that fits looks exactly as
 * it did before.
 */
export function ScrollableRow({ children, className, as = 'div', label }: ScrollableRowProps) {
  const scrollerRef = useRef<HTMLElement | null>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const sync = useCallback(() => {
    const el = scrollerRef.current
    if (!el) return
    const maxScroll = el.scrollWidth - el.clientWidth
    setCanScrollLeft(el.scrollLeft > OVERFLOW_EPSILON)
    setCanScrollRight(el.scrollLeft < maxScroll - OVERFLOW_EPSILON)
  }, [])

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return

    sync()

    // Both are needed: the row's own width changes with the viewport, and its
    // width changes again when the children arrive from the API.
    const observer = new ResizeObserver(sync)
    observer.observe(el)
    for (const child of Array.from(el.children)) observer.observe(child)

    return () => observer.disconnect()
  }, [sync, children])

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return

    // Bring the selected chip into view, so arriving on a deep category does
    // not open on a row scrolled to the start with the active chip off-screen.
    const active = el.querySelector<HTMLElement>('[data-active="true"]')
    active?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [children])

  const scrollBy = (direction: -1 | 1) => {
    const el = scrollerRef.current
    if (!el) return
    el.scrollBy({ left: direction * el.clientWidth * SCROLL_STEP_RATIO, behavior: 'smooth' })
  }

  const Tag = as

  return (
    <div className="relative min-w-0 flex-1">
      <Tag
        ref={scrollerRef as never}
        onScroll={sync}
        aria-label={label}
        className={cn('no-scrollbar min-w-0 overflow-x-auto', className)}
      >
        {children}
      </Tag>

      <ArrowButton side="left" visible={canScrollLeft} onClick={() => scrollBy(-1)} label={label} />
      <ArrowButton
        side="right"
        visible={canScrollRight}
        onClick={() => scrollBy(1)}
        label={label}
      />
    </div>
  )
}

function ArrowButton({
  side,
  visible,
  onClick,
  label,
}: {
  side: 'left' | 'right'
  visible: boolean
  onClick: () => void
  label?: string
}) {
  if (!visible) return null

  const Icon = side === 'left' ? ChevronLeft : ChevronRight
  const where = label ? ` ${label}` : ''

  return (
    <button
      type="button"
      onClick={onClick}
      // `hidden lg:grid`: on touch the row is swiped, so the arrows would only
      // cover the chips they are meant to reveal.
      className={cn(
        'absolute top-1/2 z-10 hidden h-7 w-7 -translate-y-1/2 place-items-center rounded-full',
        'border border-slate-200 bg-white text-slate-600 shadow-sm transition lg:grid',
        'hover:bg-tile hover:text-navy-800',
        side === 'left' ? '-left-1' : '-right-1',
      )}
      aria-label={side === 'left' ? `Scroll${where} left` : `Scroll${where} right`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </button>
  )
}
