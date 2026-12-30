import bragsLogo from '@/assets/brags-logo.png'
import { LocationPickerSheet } from '@/components/modals/LocationPickerSheet'
import { SearchPanel, type SearchMode } from '@/components/search/SearchPanel'
import { useOnClickOutside } from '@/hooks/useOnClickOutside'
import { useVoiceSearch } from '@/hooks/useVoiceSearch'
import { Bell, ChevronDown, Heart, MapPin, Mic, Search, ShoppingBasket, User } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/store'
import { selectSiteConfig } from '@/store/cmsSlice'
import { selectSelectedLocation, setSelectedLocation } from '@/store/locationSlice'
import { selectVisibleWishlistCount } from '@/store/wishlistSlice'
import { useCallback, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export function Header() {
  const [query, setQuery] = useState('')
  const [panelOpen, setPanelOpen] = useState(false)
  // AI Search is the default mode (brief §05).
  const [mode, setMode] = useState<SearchMode>('ai')
  const [locationOpen, setLocationOpen] = useState(false)

  const searchRef = useRef<HTMLDivElement>(null)
  const closePanel = useCallback(() => setPanelOpen(false), [])
  useOnClickOutside(searchRef, panelOpen, closePanel)

  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const location = useAppSelector(selectSelectedLocation)
  const setLocation = (next: string) => dispatch(setSelectedLocation(next))
  const siteConfig = useAppSelector(selectSiteConfig)
  // Matches the Wishlist page, which hides items that are in the Basket.
  const wishlistCount = useAppSelector(selectVisibleWishlistCount)
  const basketCount = useAppSelector((state) => state.basket.items.length)
  // Server-owned: zero for guests, since the feed is only fetched when signed in.
  const unreadCount = useAppSelector((state) => state.notifications.unreadCount)

  const runSearch = () => {
    setPanelOpen(false)
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    const trimmed = query.trim()
    if (trimmed) navigate(`/search?q=${encodeURIComponent(trimmed)}&mode=${mode}`)
  }

  const { listening, voiceError, clearVoiceError, startVoiceSearch } = useVoiceSearch((transcript) => {
    setQuery(transcript)
    setMode('ai')
    setPanelOpen(false)
    navigate(`/search?q=${encodeURIComponent(transcript)}&mode=ai`)
  })

  return (
    <div className="bg-white">
      {/* On narrow screens the search drops to its own full-width row below the
          logo and account actions, which stay side by side. */}
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 md:flex-nowrap lg:gap-x-8">
        {/* Logo + tagline */}
        <Link to="/" className="order-1 flex shrink-0 flex-col">
          <img src={siteConfig?.logo_url || bragsLogo} alt="Brags" className="h-5 w-auto sm:h-6" />
          <span className="text-accent-600 mt-1 hidden text-[11px] font-semibold sm:block">
            {siteConfig?.tagline ?? 'Find anything. Anywhere.'}
          </span>
        </Link>

        {/* Search */}
        <div
          ref={searchRef}
          className="relative order-3 flex w-full min-w-0 basis-full justify-center md:order-2 md:w-auto md:flex-1 md:basis-auto"
        >
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              runSearch()
            }}
            className={`flex h-10 w-full max-w-[460px] items-center rounded-full border bg-white pr-1 pl-4 transition ${
              panelOpen ? 'border-accent-500 ring-accent-500/20 ring-2' : 'border-slate-300'
            }`}
          >
            <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setPanelOpen(true)}
              onClick={() => setPanelOpen(true)}
              placeholder={
                mode === 'ai' ? 'Ask Wyn or search anything...' : 'What are you looking for?'
              }
              aria-label="Search"
              aria-expanded={panelOpen}
              aria-haspopup="dialog"
              className="min-w-0 flex-1 bg-transparent px-2.5 text-[13px] text-slate-700 outline-none placeholder:text-slate-400"
            />
            <button
              type="button"
              onClick={startVoiceSearch}
              aria-label={listening ? 'Stop voice search' : 'Voice search with Ask Wyn'}
              title={listening ? 'Listening... tap to stop' : 'Voice search with Ask Wyn'}
              className={`mr-1 grid h-8 w-8 shrink-0 place-items-center rounded-full transition ${
                listening
                  ? 'animate-pulse bg-red-50 text-red-600'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
              }`}
            >
              <Mic className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="submit"
              aria-label="Submit search"
              className="bg-accent-500 hover:bg-accent-600 grid h-8 w-8 shrink-0 place-items-center rounded-full text-white transition"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          {voiceError && (
            <div
              role="alert"
              onClick={clearVoiceError}
              className="absolute top-[calc(100%+6px)] left-1/2 z-50 w-max max-w-[90vw] -translate-x-1/2 cursor-pointer rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-[11px] font-medium text-red-700 shadow-md"
            >
              {voiceError}
            </div>
          )}

          {panelOpen && (
            <SearchPanel
              mode={mode}
              onModeChange={setMode}
              query={query}
              onQueryChange={setQuery}
              location={location}
              onLocationChange={setLocation}
              onSubmit={runSearch}
              onClose={closePanel}
            />
          )}
        </div>

        {/* Location + account actions */}
        <div className="order-2 ml-auto flex shrink-0 items-center gap-3 sm:gap-5 md:order-3 md:ml-0">
          <button
            type="button"
            onClick={() => setLocationOpen(true)}
            aria-haspopup="dialog"
            className="hover:text-accent-600 hidden items-center gap-1 text-[13px] font-semibold text-slate-800 transition lg:flex"
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            {location}
            <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          </button>

          <HeaderAction to="/account" icon={User} label="Account" />
          <HeaderAction to="/notifications" icon={Bell} label="Alerts" count={unreadCount} />
          <HeaderAction to="/wishlist" icon={Heart} label="Wishlist" count={wishlistCount} />
          <HeaderAction to="/basket" icon={ShoppingBasket} label="Basket" count={basketCount} />
        </div>
      </div>

      <LocationPickerSheet
        open={locationOpen}
        onClose={() => setLocationOpen(false)}
        location={location}
        onLocationChange={setLocation}
      />
    </div>
  )
}

interface HeaderActionProps {
  to: string
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
  label: string
  count?: number
}

function HeaderAction({ to, icon: Icon, label, count }: HeaderActionProps) {
  return (
    <Link
      to={to}
      className="hover:text-accent-600 flex flex-col items-center gap-0.5 text-slate-800 transition"
    >
      <span className="relative">
        <Icon className="h-5 w-5" aria-hidden={true} />
        {count !== undefined && count > 0 && (
          <span className="bg-count absolute -top-1.5 -right-2 grid h-[15px] min-w-[15px] place-items-center rounded-full px-1 text-[9px] font-bold text-white">
            {count}
          </span>
        )}
      </span>
      <span className="hidden text-[10px] font-medium sm:block">{label}</span>
    </Link>
  )
}
