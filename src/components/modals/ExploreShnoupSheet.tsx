import shnoupLogo from '@/assets/shnoup_logo.png'
import { Modal } from '@/components/modals/Modal'
import { openShnoup } from '@/lib/shnoup'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { FaMobileScreenButton, FaTag, FaGlobe } from 'react-icons/fa6'

const HIGHLIGHTS = [
  { icon: FaTag, label: 'Shnoupons, flash offers and member-only codes' },
  { icon: FaMobileScreenButton, label: 'One free account works across Brags and Shnoup' },
  { icon: FaGlobe, label: 'Opens in the Shnoup app, or on app.shnoup.com' },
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
          The other half of the ecosystem
        </p>
        <h3 className="mt-1 text-lg font-extrabold">Brags finds it. Shnoup discounts it.</h3>
        <p className="mt-1.5 text-[12px] text-white/75">
          Shnoup is the offers platform that sits alongside Brags. Same account, same businesses,
          nothing extra to pay.
        </p>
      </div>

      <ul className="mt-4 space-y-2.5">
        {HIGHLIGHTS.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-2.5">
            <span className="bg-tile text-accent-500 grid h-8 w-8 shrink-0 place-items-center rounded-lg">
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="text-[12px] font-medium text-slate-700">{label}</span>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => {
            onClose()
            openShnoup()
          }}
          className="bg-accent-500 hover:bg-accent-600 flex items-center justify-center gap-2 rounded-full py-2.5 text-[13px] font-bold text-white transition"
        >
          Open Shnoup
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
        <Link
          to="/explore-shnoup"
          onClick={onClose}
          className="text-navy-800 hover:border-accent-400 rounded-full border border-slate-300 py-2.5 text-center text-[13px] font-semibold transition"
        >
          Preview it first
        </Link>
      </div>
    </Modal>
  )
}
