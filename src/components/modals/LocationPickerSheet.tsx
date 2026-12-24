import { shortLocationLabel } from '@/api/locations'
import { Modal } from '@/components/modals/Modal'
import { searchLocations } from '@/data/homeContent'
import { cn } from '@/lib/cn'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  clearLocationError,
  geolocationFailed,
  loadPopularLocations,
  lookupLocation,
  selectLocating,
  selectLocationError,
  selectLocationStatus,
  selectPopularError,
  selectPopularLocations,
  selectPopularStatus,
  selectRadiusOptions,
  selectRadiusUnit,
  selectResolvedLocation,
  setLocating,
} from '@/store/locationSlice'
import { useEffect, useState } from 'react'
import {
  FaCheck,
  FaLocationCrosshairs,
  FaSpinner,
  FaTriangleExclamation,
} from 'react-icons/fa6'

interface LocationPickerSheetProps {
  open: boolean
  onClose: () => void
  location: string
  onLocationChange: (location: string) => void
}

/** Shared "Location Picker Sheet": Near Me, radius, UK-wide (default), Worldwide. */
export function LocationPickerSheet({
  open,
  onClose,
  location,
  onLocationChange,
}: LocationPickerSheetProps) {
  const [radius, setRadius] = useState<number | null>(null)
  const [postcode, setPostcode] = useState('')

  const dispatch = useAppDispatch()
  const resolved = useAppSelector(selectResolvedLocation)
  const status = useAppSelector(selectLocationStatus)
  const error = useAppSelector(selectLocationError)
  const locating = useAppSelector(selectLocating)
  const popular = useAppSelector(selectPopularLocations)
  const radiusOptions = useAppSelector(selectRadiusOptions)
  const radiusUnit = useAppSelector(selectRadiusUnit)
  const popularStatus = useAppSelector(selectPopularStatus)
  const popularError = useAppSelector(selectPopularError)
  const busy = status === 'loading' || locating

  // The towns and radius choices are CMS-managed, so they are fetched rather
  // than hard-coded. Loaded when the sheet opens, and only once.
  useEffect(() => {
    if (!open || popularStatus !== 'idle') return
    const promise = dispatch(loadPopularLocations())
    return () => promise.abort()
  }, [open, popularStatus, dispatch])

  // Falls back to the second option, matching the old default of 10 miles.
  const activeRadius = radius ?? radiusOptions[1] ?? radiusOptions[0] ?? null

  const choose = (value: string) => {
    onLocationChange(value)
    onClose()
  }

  /**
   * Resolves what the user typed, then adopts the server's own label.
   *
   * The sheet stays open on success so the resolved place is shown back —
   * this is a geocoder, not a validator, and free text resolves to *something*.
   * Letting the user see the match before confirming is the only guard.
   */
  const submitPostcode = async (event: React.FormEvent) => {
    event.preventDefault()
    const value = postcode.trim()
    if (value.length === 0) return
    await dispatch(lookupLocation({ postcode: value }))
  }

  /** Reverse-geocodes the browser's coordinates. */
  const useMyLocation = () => {
    if (!('geolocation' in navigator)) {
      dispatch(geolocationFailed('This browser cannot share your location.'))
      return
    }

    dispatch(setLocating(true))
    navigator.geolocation.getCurrentPosition(
      (position) => {
        void dispatch(
          lookupLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          }),
        )
      },
      (geoError) => {
        dispatch(
          geolocationFailed(
            geoError.code === geoError.PERMISSION_DENIED
              ? 'Location permission was denied. Enter a postcode instead.'
              : 'Could not get your location. Enter a postcode instead.',
          ),
        )
      },
      { timeout: 10_000, maximumAge: 300_000 },
    )
  }

  return (
    <Modal open={open} onClose={onClose} title="Choose a location" variant="sheet">
      <button
        type="button"
        onClick={useMyLocation}
        disabled={busy}
        aria-busy={locating}
        className="bg-tile hover:bg-tile-hover flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition disabled:opacity-60"
      >
        <span className="text-accent-500 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white">
          {locating ? (
            <FaSpinner className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <FaLocationCrosshairs className="h-4 w-4" aria-hidden="true" />
          )}
        </span>
        <span>
          <span className="text-navy-800 block text-[13px] font-bold">
            {locating ? 'Finding you...' : 'Use my current location'}
          </span>
          <span className="block text-[12px] text-slate-500">Results nearest to you first</span>
        </span>
      </button>

      <form onSubmit={submitPostcode} className="mt-4">
        <label className="block">
          <span className="text-[13px] font-semibold text-slate-700">
            Town, city or postcode
          </span>
          <div className="mt-1.5 flex gap-2">
            <input
              value={postcode}
              onChange={(e) => setPostcode(e.target.value)}
              placeholder="e.g. Nottingham or NG1 1AA"
              className="focus:border-accent-500 h-11 min-w-0 flex-1 rounded-lg border border-slate-300 px-3 text-[14px] outline-none"
            />
            <button
              type="submit"
              disabled={postcode.trim().length === 0 || busy}
              className="bg-accent-500 hover:bg-accent-600 shrink-0 rounded-lg px-5 text-[13px] font-bold text-white transition disabled:opacity-50"
            >
              {status === 'loading' && !locating ? 'Checking...' : 'Find'}
            </button>
          </div>
        </label>
      </form>

      {error !== null && (
        <div
          role="alert"
          className="mt-3 flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700"
        >
          <span className="flex-1">{error}</span>
          <button
            type="button"
            onClick={() => dispatch(clearLocationError())}
            className="font-semibold underline underline-offset-2"
          >
            Dismiss
          </button>
        </div>
      )}

      {resolved && status === 'succeeded' && (
        <div
          role="status"
          className="bg-tile mt-3 rounded-lg px-3 py-2.5"
          data-testid="resolved-location"
        >
          <p className="text-navy-800 text-[13px] font-bold">
            {shortLocationLabel(resolved)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">{resolved.display_name}</p>

          {!resolved.is_served && (
            <p className="mt-1.5 flex items-start gap-1.5 text-[11px] font-medium text-amber-700">
              <FaTriangleExclamation
                className="mt-0.5 h-3 w-3 shrink-0"
                aria-hidden="true"
              />
              Brags does not cover this area yet. You can still search UK-wide.
            </p>
          )}

          <button
            type="button"
            onClick={() => choose(shortLocationLabel(resolved))}
            className="bg-navy-700 mt-2.5 rounded-full px-4 py-2 text-[12px] font-bold text-white transition hover:opacity-90"
          >
            Use this location
          </button>
        </div>
      )}

      <fieldset className="mt-4">
        <legend className="text-[13px] font-semibold text-slate-700">Search radius</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {radiusOptions.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setRadius(option)}
              aria-pressed={activeRadius === option}
              className={cn(
                'rounded-full px-3 py-1.5 text-[12px] font-semibold transition',
                activeRadius === option
                  ? 'bg-navy-700 text-white'
                  : 'bg-tile text-navy-800 hover:bg-tile-hover',
              )}
            >
              {option} {radiusUnit}
            </button>
          ))}
        </div>
      </fieldset>

      {(popular.length > 0 || popularStatus === 'loading' || popularError !== null) && (
        <section className="mt-5 border-t border-slate-200 pt-4">
          <p className="text-[13px] font-semibold text-slate-700">Popular locations</p>

          {popularError !== null ? (
            <div
              role="alert"
              className="mt-2 flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700"
            >
              <span className="flex-1">{popularError}</span>
              <button
                type="button"
                onClick={() => void dispatch(loadPopularLocations())}
                className="font-semibold underline underline-offset-2"
              >
                Try again
              </button>
            </div>
          ) : popular.length === 0 ? (
            <div className="mt-2 flex flex-wrap gap-2" aria-hidden="true">
              {Array.from({ length: 6 }, (_, index) => (
                <span
                  key={index}
                  className="h-7 w-20 animate-pulse rounded-full bg-slate-200"
                />
              ))}
            </div>
          ) : (
            <ul className="mt-2 flex flex-wrap gap-2">
              {popular.map((town) => (
                <li key={town.slug}>
                  <button
                    type="button"
                    onClick={() => choose(town.name)}
                    aria-pressed={location === town.name}
                    className={cn(
                      'rounded-full px-3 py-1.5 text-[12px] font-semibold transition',
                      location === town.name
                        ? 'bg-navy-700 text-white'
                        : 'bg-tile text-navy-800 hover:bg-tile-hover',
                    )}
                  >
                    {town.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <ul className="mt-5 space-y-1 border-t border-slate-200 pt-4">
        {searchLocations.map((option) => (
          <li key={option}>
            <button
              type="button"
              onClick={() => choose(option)}
              className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition hover:bg-slate-50"
            >
              <span className="text-[13px] font-semibold text-slate-800">
                {option}
                {option === 'United Kingdom' && (
                  <span className="ml-2 text-[11px] font-medium text-slate-400">Default</span>
                )}
              </span>
              {location === option && (
                <FaCheck className="text-accent-500 h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  )
}
