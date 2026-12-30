import shnoupSwipeLogo from '@/assets/shnoup_logo.png'
import { ExploreShnoupSheet } from '@/components/modals/ExploreShnoupSheet'
import { cn } from '@/lib/cn'
import { useAppSelector } from '@/store'
import { selectVisibleWishlistCount } from '@/store/wishlistSlice'
import { Heart, Home, ShoppingBasket, User } from 'lucide-react'
import { useState } from 'react'
import { NavLink } from 'react-router-dom'

/**
 * The floating bottom navigation from the consumer app: Brags, Wishlist,
 * SHNOUP, Basket, You.
 *
 * Mounted below `lg` only — the desktop header and main nav already carry the
 * same destinations, so a second copy there would be redundant. The page gains
 * matching bottom padding from a media query in `index.css`, keyed to the same
 * breakpoint; move one and the last section of every page slides under the bar.
 *
 * The middle item is deliberately not a route. SHNOUP is the sibling platform,
 * so it opens the Explore Shnoup sheet, which decides between the `shnoup://`
 * app and the web fallback.
 */
export function MobileBottomNav() {
  const [shnoupOpen, setShnoupOpen] = useState(false)
  // Matches the Wishlist page, which hides items that are in the Basket.
  const wishlistCount = useAppSelector(selectVisibleWishlistCount)
  const basketCount = useAppSelector((state) => state.basket.items.length)

  return (
    <>
      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-40 lg:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="mx-auto max-w-[420px] px-3 pb-3">
          <div className="border-tile-border flex items-end justify-between rounded-full border bg-white px-2 py-1.5 shadow-[0_6px_24px_rgba(15,37,62,0.16)]">
            <BottomNavLink to="/" icon={Home} label="Brags" end />
            <BottomNavLink to="/wishlist" icon={Heart} label="Wishlist" count={wishlistCount} />

            {/* The raised centre button, lifted clear of the pill so it reads as
                the primary action rather than one of five equal tabs. */}
            <button
              type="button"
              onClick={() => setShnoupOpen(true)}
              aria-haspopup="dialog"
              aria-label="Explore Shnoup"
              className="-mt-6 flex shrink-0 flex-col items-center gap-0.5"
            >
              <span className="bg-navy-800 grid h-14 w-14 place-items-center rounded-full ring-4 ring-white">
                <img
                  src={shnoupSwipeLogo}
                  alt=""
                  aria-hidden="true"
                  className="h-7 w-7 object-contain"
                />
              </span>
              <span className="text-navy-800 text-[10px] leading-none font-extrabold tracking-wide">
                SHNOUP
              </span>
            </button>

            <BottomNavLink to="/basket" icon={ShoppingBasket} label="Basket" count={basketCount} />
            <BottomNavLink to="/account" icon={User} label="You" />
          </div>
        </div>
      </nav>

      <ExploreShnoupSheet open={shnoupOpen} onClose={() => setShnoupOpen(false)} />
    </>
  )
}

interface BottomNavLinkProps {
  to: string
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
  label: string
  count?: number
  /** Exact matching, so "Brags" is not active on every route under `/`. */
  end?: boolean
}

function BottomNavLink({ to, icon: Icon, label, count, end }: BottomNavLinkProps) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'flex min-w-[56px] flex-col items-center gap-0.5 rounded-full px-1 py-1.5 transition',
          isActive ? 'text-accent-500' : 'text-slate-500',
        )
      }
    >
      <span className="relative">
        <Icon className="h-[22px] w-[22px]" aria-hidden={true} />
        {count !== undefined && count > 0 && (
          <span className="bg-count absolute -top-1.5 -right-2 grid h-[15px] min-w-[15px] place-items-center rounded-full px-1 text-[9px] font-bold text-white">
            {count}
          </span>
        )}
      </span>
      <span className="text-[10px] leading-none font-semibold">{label}</span>
    </NavLink>
  )
}
