import shnoupLogo from '@/assets/shnoup_logo.png'
import { Modal } from '@/components/modals/Modal'
import { SHNOUP_WEB_URL, openShnoup } from '@/lib/shnoup'
import { Heart, ShoppingBasket, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { FaGlobe, FaMobileScreenButton, FaTag } from 'react-icons/fa6'

const HIGHLIGHTS = [
  { icon: Heart, label: 'Swipe left to Wishlist' },
  { icon: ShoppingBasket, label: 'Swipe right to Basket' },
  { icon: Sparkles, label: 'Ask Wyn AI-powered discovery' },
  { icon: FaTag, label: 'Exclusive Shnoupons' },
]

interface ExploreShnoupSheetProps {
  open: boolean
  onClose: () => void
}

/** Shared "Explore Shnoup Sheet" modal. */
export function ExploreShnoupSheet({ open, onClose }: ExploreShnoupSheetProps) {
  return (
    <Modal open={open} onClose={onClose} title="Explore Shnoup" variant="sheet">
      <div className="bg-navy-800 rounded-xl px-5 py-5 text-white">
        <img src={shnoupLogo} alt="Shnoup" className="mb-3 h-14 w-auto object-contain" />
        <p className="text-accent-400 text-[10px] font-bold tracking-wider uppercase">
          Social meets shopping · The new way to shop
        </p>
        <h3 className="mt-1 text-lg font-extrabold">Discover. Swipe. SHNOUP.</h3>
        <p className="mt-1.5 text-[12px] leading-relaxed text-white/80">
          Discover exciting products, services, experiences and businesses through engaging video
          content and AI-powered discovery. Simply swipe to shop. It’s fun, easy and completely
          free.
        </p>
      </div>

      <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {HIGHLIGHTS.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-2.5">
            <span className="bg-tile text-accent-500 grid h-8 w-8 shrink-0 place-items-center rounded-lg">
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="text-[12px] font-semibold text-slate-700">{label}</span>
          </li>
        ))}
      </ul>

      <p className="mt-4 text-center text-[11px] font-semibold text-slate-500">
        Powered by Brags. Two platforms. One experience.
      </p>

      <div className="mt-4 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => {
            onClose()
            openShnoup()
          }}
          className="bg-accent-500 hover:bg-accent-600 flex items-center justify-center gap-2 rounded-full py-2.5 text-[13px] font-bold text-white transition"
        >
          <FaMobileScreenButton className="h-3.5 w-3.5" aria-hidden="true" />
          Open Shnoup App
        </button>
        <a
          href={SHNOUP_WEB_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClose}
          className="text-navy-800 hover:border-accent-400 flex items-center justify-center gap-2 rounded-full border border-slate-300 py-2.5 text-[13px] font-semibold transition"
        >
          <FaGlobe className="h-3.5 w-3.5" aria-hidden="true" />
          Explore on Web
        </a>
        <Link
          to="/explore-shnoup"
          onClick={onClose}
          className="text-accent-600 py-1 text-center text-[12px] font-semibold hover:underline"
        >
          Learn more about Shnoup
        </Link>
      </div>
    </Modal>
  )
}
