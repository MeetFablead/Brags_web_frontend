import { cn } from '@/lib/cn'
import { useEffect, useState } from 'react'
import { FaClock } from 'react-icons/fa6'

/** Items stay in the Basket for 60 minutes, then move to the Wishlist. */
export const BASKET_TTL_MS = 60 * 60 * 1000

function remainingFrom(expiresAt: number) {
  return Math.max(0, expiresAt - Date.now())
}

/**
 * Live per-item countdown. Calls `onExpire` once the window closes.
 *
 * `expiresAt` comes from the server and is preferred, so the countdown matches
 * Shnoup's to the second. Without it the window is derived from `addedAt`,
 * which only happens for a guest's local-only entry.
 */
export function BasketCountdown({
  addedAt,
  expiresAt,
  onExpire,
}: {
  addedAt: number
  expiresAt?: number
  onExpire: () => void
}) {
  const deadline = expiresAt ?? addedAt + BASKET_TTL_MS
  const [remaining, setRemaining] = useState(() => remainingFrom(deadline))

  useEffect(() => {
    const tick = window.setInterval(() => {
      const next = remainingFrom(deadline)
      setRemaining(next)
      if (next === 0) onExpire()
    }, 1000)

    return () => window.clearInterval(tick)
  }, [deadline, onExpire])

  const minutes = Math.floor(remaining / 60000)
  const seconds = Math.floor((remaining % 60000) / 1000)
  const urgent = remaining <= 5 * 60 * 1000

  return (
    <p
      aria-live="polite"
      className={cn(
        'mt-1.5 flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold',
        urgent ? 'bg-red-50 text-red-600' : 'bg-tile text-navy-800',
      )}
    >
      <FaClock className="h-2.5 w-2.5" aria-hidden="true" />
      {remaining === 0
        ? 'Moving to your Wishlist…'
        : `${minutes}:${String(seconds).padStart(2, '0')} left in your Basket`}
    </p>
  )
}
