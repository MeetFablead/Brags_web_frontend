import { searchLocations } from '@/data/homeContent'
import { cn } from '@/lib/cn'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  clearSuggestions,
  fetchSuggestions,
  selectSuggestBusinesses,
  selectSuggestCategories,
  selectSuggestError,
  selectSuggestStatus,
  selectSuggestTerms,
} from '@/store/catalogueSlice'
import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FaChevronDown,
  FaFolderOpen,
  FaLocationDot,
  FaMagnifyingGlass,
  FaStore,
  FaWandMagicSparkles,
} from 'react-icons/fa6'

export type SearchMode = 'ai' | 'classic'

const TABS: { mode: SearchMode; label: string }[] = [
  { mode: 'ai', label: 'AI Search (default)' },
  { mode: 'classic', label: 'Classic Search' },
]

const COPY: Record<SearchMode, { prompt: string; placeholder: string; action: string }> = {
  ai: {
    prompt: 'Tell us what you are looking for',
    placeholder: 'A romantic weekend away for under £300...',
    action: 'Search with AI',
  },
  classic: {
    prompt: 'Search products, services, experiences and businesses',
    placeholder: 'e.g. wireless headphones',
    action: 'Search',
  },
}

/** Characters needed before the category look-ahead fires. */
const MIN_SUGGEST_LENGTH = 2
/** Quiet period after the last keystroke before the request goes out. */
const SUGGEST_DEBOUNCE_MS = 300
/** Rows per group. Must be a positive integer — see `fetchSearchSuggestions`. */
const SUGGEST_LIMIT = 6

interface SearchPanelProps {
  mode: SearchMode
  onModeChange: (mode: SearchMode) => void
  query: string
  onQueryChange: (query: string) => void
  location: string
  onLocationChange: (location: string) => void
  onSubmit: () => void
  /** Dismisses the panel without running a free-text search. */
  onClose: () => void
}

export function SearchPanel({
  mode,
  onModeChange,
  query,
  onQueryChange,
  location,
  onLocationChange,
  onSubmit,
  onClose,
}: SearchPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const copy = COPY[mode]

  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const terms = useAppSelector(selectSuggestTerms)
  const suggestions = useAppSelector(selectSuggestCategories)
  const businesses = useAppSelector(selectSuggestBusinesses)
  const suggestStatus = useAppSelector(selectSuggestStatus)
  const suggestError = useAppSelector(selectSuggestError)
  const isSuggesting = suggestStatus === 'loading'
  const hasAny = terms.length > 0 || suggestions.length > 0 || businesses.length > 0

  // Move the caret into the panel as soon as it opens, and again on tab change.
  useEffect(() => {
    inputRef.current?.focus()
  }, [mode])

  // Debounced category look-ahead; each keystroke aborts the request before it.
  useEffect(() => {
    const term = query.trim()

    if (term.length < MIN_SUGGEST_LENGTH) {
      dispatch(clearSuggestions())
      return
    }

    let request: { abort: () => void } | undefined

    const timer = window.setTimeout(() => {
      request = dispatch(fetchSuggestions({ query: term, limit: SUGGEST_LIMIT }))
    }, SUGGEST_DEBOUNCE_MS)

    return () => {
      window.clearTimeout(timer)
      request?.abort()
    }
  }, [dispatch, query])

  /** A term suggestion runs an ordinary search for that text. */
  function runTerm(term: string) {
    onClose()
    navigate(`/search?q=${encodeURIComponent(term)}&mode=${mode}`)
  }

  /** Businesses link by `business_id`; `id` is not unique across brands. */
  function openBusiness(businessId: number) {
    onClose()
    navigate(`/business/${businessId}`)
  }

  function openCategory(categoryName: string) {
    onClose()
    navigate(
      `/search?q=${encodeURIComponent(categoryName)}&category=${encodeURIComponent(categoryName)}&mode=${mode}`,
    )
  }

  /** Left/Right arrows move between tabs, per the WAI-ARIA tabs pattern. */
  const onTabKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    onModeChange(mode === 'ai' ? 'classic' : 'ai')
  }

  return (
    <div className="absolute top-[calc(100%+8px)] left-1/2 z-50 w-[min(560px,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
      {/* Tabs */}
      <div role="tablist" aria-label="Search mode" className="grid grid-cols-2">
        {TABS.map((tab) => {
          const selected = tab.mode === mode

          return (
            <button
              key={tab.mode}
              role="tab"
              type="button"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onModeChange(tab.mode)}
              onKeyDown={onTabKeyDown}
              className={cn(
                'flex items-center justify-center gap-2 border-b px-4 py-3 text-[13px] transition',
                selected
                  ? 'border-accent-500 text-navy-800 bg-tile font-bold'
                  : 'border-slate-200 bg-slate-50 font-medium text-slate-500 hover:bg-slate-100',
              )}
            >
              {tab.mode === 'ai' && <FaWandMagicSparkles className="h-3 w-3" aria-hidden="true" />}
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Body */}
      <div className="px-4 py-4">
        <label htmlFor="search-panel-input" className="text-[13px] font-medium text-slate-700">
          {copy.prompt}
        </label>

        <input
          id="search-panel-input"
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onSubmit()}
          placeholder={copy.placeholder}
          className="focus:border-accent-500 focus:ring-accent-500/20 mt-2 h-11 w-full rounded-lg border border-slate-300 px-3 text-[14px] text-slate-800 outline-none placeholder:text-slate-400 focus:ring-2"
        />

        {query.trim().length >= MIN_SUGGEST_LENGTH && (
          <div className="mt-3">
            {suggestError ? (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
              >
                {suggestError}
              </p>
            ) : isSuggesting && !hasAny ? (
              <p className="text-[12px] text-slate-400">Searching...</p>
            ) : hasAny ? (
              <div className="max-h-72 space-y-3 overflow-y-auto">
                {terms.length > 0 && (
                  <section>
                    <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                      Suggestions
                    </p>
                    <ul className="mt-1.5">
                      {terms.map((term) => (
                        <li key={term}>
                          <button
                            type="button"
                            onClick={() => runTerm(term)}
                            className="hover:bg-tile flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition"
                          >
                            <FaMagnifyingGlass
                              className="h-3 w-3 shrink-0 text-slate-400"
                              aria-hidden="true"
                            />
                            <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-slate-700">
                              {term}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {suggestions.length > 0 && (
                  <section>
                    <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                      Categories
                    </p>
                    <ul className="mt-1.5">
                      {suggestions.map((suggestion) => (
                        <li key={suggestion.id}>
                          <button
                            type="button"
                            onClick={() => openCategory(suggestion.name)}
                            className="hover:bg-tile flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition"
                          >
                            <FaFolderOpen
                              className="text-accent-500 h-3 w-3 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-slate-800">
                              {suggestion.name}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {businesses.length > 0 && (
                  <section>
                    <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                      Businesses
                    </p>
                    <ul className="mt-1.5">
                      {/*
                        Keyed on brand_id: `id` is the seller id and is NOT
                        unique — two brands can share one.
                      */}
                      {businesses.map((business) => (
                        <li key={business.brand_id}>
                          <button
                            type="button"
                            onClick={() => openBusiness(business.business_id)}
                            className="hover:bg-tile flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition"
                          >
                            {business.logo_url ? (
                              <img
                                src={business.logo_url}
                                alt=""
                                loading="lazy"
                                className="h-5 w-5 shrink-0 rounded-full bg-slate-100 object-cover"
                              />
                            ) : (
                              <FaStore
                                className="text-accent-500 h-3 w-3 shrink-0"
                                aria-hidden="true"
                              />
                            )}
                            <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-slate-800">
                              {business.name}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            ) : suggestStatus === 'succeeded' ? (
              <p className="text-[12px] text-slate-400">No matches.</p>
            ) : null}
          </div>
        )}

        <div className="mt-3 flex items-center gap-2">
          <FaLocationDot className="text-accent-500 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="text-[13px] text-slate-600">Location:</span>

          <div className="relative">
            <select
              value={location}
              onChange={(e) => onLocationChange(e.target.value)}
              aria-label="Search location"
              className="text-navy-800 hover:border-accent-400 cursor-pointer appearance-none rounded-md border border-slate-300 py-1 pr-7 pl-2.5 text-[13px] font-semibold outline-none"
            >
              {searchLocations.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <FaChevronDown
              className="pointer-events-none absolute top-1/2 right-2 h-2.5 w-2.5 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* Action */}
      <button
        type="button"
        onClick={onSubmit}
        className="bg-accent-500 hover:bg-accent-600 flex w-full items-center justify-center gap-2 py-3 text-[14px] font-bold text-white transition"
      >
        <FaMagnifyingGlass className="h-3.5 w-3.5" aria-hidden="true" />
        {copy.action}
      </button>
    </div>
  )
}
