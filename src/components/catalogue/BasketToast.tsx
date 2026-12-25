import { useAppDispatch, useAppSelector } from '@/store'
import {
  clearLastAdded,
  clearLastRemoved,
  selectBasketLastAdded,
  selectBasketLastRemoved,
} from '@/store/basketSlice'
import { useEffect, useState } from 'react'
import { FaBasketShopping, FaCheck, FaTrash } from 'react-icons/fa6'
import { Link } from 'react-router-dom'

/** How long a confirmation stays on screen. */
const VISIBLE_MS = 3500

/**
 * "Added to Basket" and "Removed from Basket", shown wherever the change was
 * made — a card, a listing page or the Basket itself — rather than each of
 * them confirming for itself.
 *
 * Both are driven by the Basket's own record of what last changed, which is
 * only written once the change has gone through, so a message never promises
 * something that then failed.
 */
export function BasketToast() {
  const added = useAppSelector(selectBasketLastAdded)
  const removed = useAppSelector(selectBasketLastRemoved)
  const dispatch = useAppDispatch()
  const [shown, setShown] = useState(false)

  // Whichever happened last is the one worth showing.
  const isRemoval = Boolean(removed && (!added || removed.at > added.at))
  const event = isRemoval ? removed : added

  useEffect(() => {
    if (!event) return

    const dismiss = () => dispatch(isRemoval ? clearLastRemoved() : clearLastAdded())

    // The Basket is persisted, so a value left from an earlier session would
    // otherwise greet the user with a message about something long since done.
    if (Date.now() - event.at > VISIBLE_MS) {
      dismiss()
      return
    }

    setShown(true)
    const timer = window.setTimeout(() => {
      setShown(false)
      dismiss()
    }, VISIBLE_MS)
    return () => window.clearTimeout(timer)
  }, [event, isRemoval, dispatch])

  if (!event || !shown) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-sm items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg sm:right-6 sm:left-auto sm:mx-0"
    >
      <span
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${
          isRemoval ? 'bg-slate-100 text-slate-600' : 'bg-basket text-slate-900'
        }`}
      >
        {isRemoval ? (
          <FaTrash className="h-3 w-3" aria-hidden="true" />
        ) : (
          <FaCheck className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-navy-800 text-[13px] font-bold">
          {isRemoval ? 'Removed from Basket' : 'Added to Basket'}
        </p>
        <p className="truncate text-[12px] text-slate-500">{event.title}</p>
      </div>

      {!isRemoval && (
        <Link
          to="/basket"
          onClick={() => dispatch(clearLastAdded())}
          className="bg-navy-700 hover:bg-navy-800 flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-bold text-white transition"
        >
          <FaBasketShopping className="h-3 w-3" aria-hidden="true" />
          View
        </Link>
      )}
    </div>
  )
}
