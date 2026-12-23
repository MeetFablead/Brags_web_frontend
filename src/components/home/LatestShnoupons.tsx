import { SectionHeading } from '@/components/home/SectionHeading'
import { GuestLoginPrompt } from '@/components/modals/GuestLoginPrompt'
import { latestShnoupons } from '@/data/homeContent'
import { cn } from '@/lib/cn'
import { useAppSelector } from '@/store'
import { selectIsAuthenticated } from '@/store/authSlice'
import { Heart } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export function LatestShnoupons() {
  return (
    <section aria-labelledby="latest-shnoupons">
      <SectionHeading
        id="latest-shnoupons"
        title="Latest Shnoupons"
        actionLabel="View all offers"
        actionTo="/shnoupons"
      />

      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {latestShnoupons.map((shnoupon) => (
          <li key={shnoupon.id}>
            <ShnouponCard shnoupon={shnoupon} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function ShnouponCard({ shnoupon }: { shnoupon: (typeof latestShnoupons)[number] }) {
  // Local-only until the API layer lands.
  const [saved, setSaved] = useState(false)
  const [gateOpen, setGateOpen] = useState(false)
  const signedIn = useAppSelector(selectIsAuthenticated)
  const navigate = useNavigate()

  return (
    <>
      <article
      onClick={() => navigate('/shnoupons')}
      className="cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition hover:shadow-md"
    >
      <div className="relative">
        <img
          src={shnoupon.imageUrl}
          alt={shnoupon.title}
          loading="lazy"
          className="aspect-[5/2] w-full object-cover"
        />
        <span className="bg-badge absolute bottom-2 left-3 rounded-full px-2.5 py-[3px] text-[10px] font-bold text-white">
          {shnoupon.discount}
        </span>
      </div>

      <div className="flex items-start justify-between gap-2 px-3 py-2.5">
        <div className="min-w-0">
          <h3 className="truncate text-[13px] font-bold text-slate-900">
            <Link
              to="/shnoupons"
              onClick={(e) => e.stopPropagation()}
              className="hover:underline"
            >
              {shnoupon.title}
            </Link>
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-500">{shnoupon.businessName}</p>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            if (signedIn) setSaved((v) => !v)
            else setGateOpen(true)
          }}
          aria-pressed={saved}
          aria-label={
            saved ? `Remove ${shnoupon.title} from Wishlist` : `Save ${shnoupon.title} to Wishlist`
          }
          className="hover:text-badge shrink-0 pt-0.5 text-slate-400 transition"
        >
          <Heart className={cn('h-[18px] w-[18px]', saved && 'fill-badge text-badge')} />
        </button>
      </div>
    </article>

      <GuestLoginPrompt
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        reason="save items to your Wishlist"
      />
    </>
  )
}
