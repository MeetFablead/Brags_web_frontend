import type { SiteNavLink } from '@/api/cms'
import swipeHandIcon from '@/assets/bottombarlogo.png'
import { ScrollableRow } from '@/components/common/ScrollableRow'
import { CategoriesMenu } from '@/components/layout/CategoriesMenu'
import { ExploreShnoupSheet } from '@/components/modals/ExploreShnoupSheet'
import { navLinks as defaultNavLinks } from '@/data/homeContent'
import { useOnClickOutside } from '@/hooks/useOnClickOutside'
import { useAppSelector } from '@/store'
import { selectSiteConfig, selectSiteStatus } from '@/store/cmsSlice'
import { isBroadLocation, selectSelectedLocation } from '@/store/locationSlice'
import { ArrowRight, ChevronDown, Menu } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { NavLink } from 'react-router-dom'

export function MainNav() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [shnoupOpen, setShnoupOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)
  const closeTimerRef = useRef<number | null>(null)
  const siteConfig = useAppSelector(selectSiteConfig)
  const siteStatus = useAppSelector(selectSiteStatus)
  const navLoading = !siteConfig && (siteStatus === 'idle' || siteStatus === 'loading')
  const selectedLocation = useAppSelector(selectSelectedLocation)
  const broadLocation = isBroadLocation(selectedLocation)
  const rawLinks: SiteNavLink[] = siteConfig?.navigation_links?.length
    ? siteConfig.navigation_links
    : defaultNavLinks
  const links = rawLinks
    .filter((item) => item.visible !== false)
    .map((item) => {
      const to = item.url ?? item.to ?? '/'
      const label =
        broadLocation && to === '/businesses' && /^local businesses$/i.test(item.label.trim())
          ? 'Explore Businesses'
          : item.label
      return { label, to }
    })

  const cancelClose = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }, [])

  const closeMenu = useCallback(() => {
    cancelClose()
    setMenuOpen(false)
  }, [cancelClose])

  const handlePointerEnter = useCallback(
    (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      cancelClose()
      setMenuOpen(true)
    },
    [cancelClose],
  )

  const handlePointerLeave = useCallback(
    (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      cancelClose()
      closeTimerRef.current = window.setTimeout(() => {
        setMenuOpen(false)
        closeTimerRef.current = null
      }, 120)
    },
    [cancelClose],
  )

  useEffect(() => cancelClose, [cancelClose])
  useOnClickOutside(navRef, menuOpen, closeMenu)

  return (
    <nav ref={navRef} aria-label="Main" className="relative border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1280px] items-center gap-4 px-4 py-1.5 lg:gap-7">
        <button
          type="button"
          onClick={() => {
            cancelClose()
            setMenuOpen((open) => !open)
          }}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          aria-expanded={menuOpen}
          aria-haspopup="true"
          className="hover:text-accent-600 flex shrink-0 items-center gap-2 text-[13px] font-bold text-slate-900 transition"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
          <span className="hidden sm:inline">All Categories</span>
          <ChevronDown
            className={`h-3.5 w-3.5 text-slate-500 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        <ScrollableRow as="ul" className="flex items-center gap-5 lg:gap-7" label="main navigation">
          {navLoading
            ? Array.from({ length: 6 }, (_, index) => (
                <li key={index} className="h-4 w-16 animate-pulse rounded bg-slate-200" />
              ))
            : links.map(({ label, to }) => (
                <li key={label}>
                  <NavLink
                    to={to}
                    className={({ isActive }) =>
                      `hover:text-accent-600 text-[13px] font-medium whitespace-nowrap transition ${
                        isActive ? 'text-accent-600' : 'text-slate-700'
                      }`
                    }
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
        </ScrollableRow>

        <button
          type="button"
          onClick={() => setShnoupOpen(true)}
          aria-label="Explore Shnoup"
          aria-haspopup="dialog"
          className="bg-navy-700 hover:bg-navy-800 flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-[13px] font-semibold text-white transition sm:px-4"
        >
          <img
            src={swipeHandIcon}
            alt=""
            className="h-5 w-5 shrink-0 object-contain"
            aria-hidden="true"
          />
          <span className="hidden sm:inline">Explore Shnoup</span>
          <ArrowRight className="hidden h-4 w-4 sm:block" aria-hidden="true" />
        </button>
      </div>

      {menuOpen && (
        <CategoriesMenu
          onNavigate={closeMenu}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
        />
      )}

      <ExploreShnoupSheet open={shnoupOpen} onClose={() => setShnoupOpen(false)} />
    </nav>
  )
}
