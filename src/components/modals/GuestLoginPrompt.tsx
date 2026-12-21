import { Modal } from '@/components/modals/Modal'
import type { GuestGate } from '@/types/catalogue'
import { Link } from 'react-router-dom'
import { FaBasketShopping, FaHeart, FaTag, FaUserLock } from 'react-icons/fa6'

const PERKS = [
  { icon: FaTag, label: 'Reveal and copy Shnoupon codes' },
  { icon: FaHeart, label: 'Save listings and businesses to your Wishlist' },
  { icon: FaBasketShopping, label: 'Keep your Basket across every device' },
]

interface GuestLoginPromptProps {
  open: boolean
  onClose: () => void
  /** What the guest was trying to do, so the copy can be specific. */
  reason: GuestGate
}

/** Shared "Guest Login Prompt" modal. Registration is free and never forced. */
export function GuestLoginPrompt({ open, onClose, reason }: GuestLoginPromptProps) {
  return (
    <Modal open={open} onClose={onClose} title="Sign in to continue">
      <div className="text-center">
        <span className="bg-tile text-accent-500 mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full">
          <FaUserLock className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="text-[14px] font-bold text-slate-900">
          Create a free account to {reason}
        </p>
        <p className="mt-1 text-[12px] text-slate-500">
          You can keep searching and browsing as a guest whenever you like.
        </p>
      </div>

      <ul className="bg-tile mt-4 space-y-2 rounded-xl p-4">
        {PERKS.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-2.5">
            <span className="text-accent-500 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white">
              <Icon className="h-3 w-3" aria-hidden="true" />
            </span>
            <span className="text-[12px] font-medium text-slate-700">{label}</span>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-col gap-2">
        <Link
          to="/register"
          onClick={onClose}
          className="bg-accent-500 hover:bg-accent-600 rounded-full py-2.5 text-center text-[13px] font-bold text-white transition"
        >
          Create free account
        </Link>
        <Link
          to="/signin"
          onClick={onClose}
          className="text-navy-800 hover:border-accent-400 rounded-full border border-slate-300 py-2.5 text-center text-[13px] font-semibold transition"
        >
          Sign in
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="py-1 text-[12px] font-semibold text-slate-500 transition hover:text-slate-700"
        >
          Keep browsing as a guest
        </button>
      </div>
    </Modal>
  )
}
