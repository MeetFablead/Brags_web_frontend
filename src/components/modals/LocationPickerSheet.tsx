import { shortLocationLabel } from '@/api/locations'
import { Modal } from '@/components/modals/Modal'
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
  selectSearchRadius,
  setLocating,
  setSearchRadius,
} from '@/store/locationSlice'
import { useEffect, useState } from 'react'
import { FaCheck, FaFlag, FaGlobe, FaLocationCrosshairs, FaSpinner } from 'react-icons/fa6'

/**
 * The two unbounded scopes, offered as cards rather than list rows.
 *
 * They are not places, so they take no radius: picking either disables the
 * radius row, and the feed sends no `radius_miles`.
 */
const SCOPES = [
  { value: 'Worldwide', icon: FaGlobe, hint: 'Everything, everywhere' },
  { value: 'UK-Wide', icon: FaFlag, hint: 'Across the UK' },
] as const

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
  const [postcode, setPostcode] = useState('')
  /*
   * What Apply Location would commit. The sheet is a form, not a menu: picking
   * a scope or resolving a postcode stages a choice, and nothing re-queries the
   * three home sections until Apply is pressed.
   */
  const [draft, setDraft] = useState(location)

  const dispatch = useAppDispatch()
  const resolved = useAppSelector(selectResolvedLocation)
  const status = useAppSelector(selectLocationStatus)
  const error = useAppSelector(selectLocationError)
  const locating = useAppSelector(selectLocating)
  const radiusOptions = useAppSelector(selectRadiusOptions)
  const radiusUnit = useAppSelector(selectRadiusUnit)
  const radiusMiles = useAppSelector(selectSearchRadius)
  const popularStatus = useAppSelector(selectPopularStatus)
  const popularLocations = useAppSelector(selectPopularLocations)
  const popularError = useAppSelector(selectPopularError)
  const busy = status === 'loading' || locating

  /*
   * The city chips and the radius choices are both CMS-managed and arrive from
   * the same request. Loaded when the sheet first opens, and only once.
   *
   * ⚠ No abort on cleanup, deliberately. `popularStatus` is a dependency, and
   * dispatching moves it from `idle` to `loading` — which re-runs this effect
   * and would fire the previous run's cleanup on the request it just started.
   * The thunk ignores an aborted rejection, so the status stuck on `loading`
   * for ever and the chips never appeared. The guard already makes this fire
   * once, so there is nothing for a cleanup to cancel.
   */
  useEffect(() => {
    if (!open || popularStatus !== 'idle') return
    void dispatch(loadPopularLocations())
  }, [open, popularStatus, dispatch])

  // Reopening the sheet discards an abandoned draft rather than resuming it.
  useEffect(() => {
    if (open) setDraft(location)
  }, [open, location])

  // A resolved postcode becomes the staged choice, so Apply commits the
  // server's own label rather than the raw text that was typed.
  useEffect(() => {
    if (status === 'succeeded' && resolved) setDraft(shortLocationLabel(resolved))
  }, [status, resolved])

  // Falls back to the second option, matching the design's default of 10 miles.
  const activeRadius = radiusMiles ?? radiusOptions[1] ?? radiusOptions[0] ?? null

  /** UK-wide and worldwide searches are not bounded by a distance. */
  const radiusApplies = draft !== 'UK-Wide' && draft !== 'Worldwide'

  /** The place the radius is measured from, for the hint under the buttons. */
  const radiusAnchor =
    resolved && status === 'succeeded'
      ? shortLocationLabel(resolved)
      : draft === 'Near Me'
        ? 'you'
        : radiusApplies
          ? draft
          : null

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
    <Modal open={open} onClose={onClose} title="Choose Location" variant="sheet">
      <p className="-mt-1 mb-4 text-[12px] text-slate-500">
        Browse globally or filter by your area
      </p>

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
          <span className="text-[13px] font-semibold text-slate-700">Town, city or postcode</span>
          <div className="mt-1.5 flex gap-2">
            <input
              value={postcode}
              onChange={(e) => setPostcode(e.target.value)}
              placeholder="Enter postcode, city or country..."
              className="focus:border-accent-500 h-11 min-w-0 flex-1 rounded-lg border border-slate-300 px-3 text-[14px] outline-none"
            />
            <button
              type="submit"
              disabled={postcode.trim().length === 0 || busy}
              className="bg-navy-800 hover:bg-navy-900 shrink-0 rounded-lg px-5 text-[13px] font-bold text-white transition disabled:opacity-50"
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
          <p className="text-navy-800 text-[13px] font-bold">{shortLocationLabel(resolved)}</p>
          <p className="mt-0.5 text-[11px] text-slate-500">{resolved.display_name}</p>

          {/*
           * `is_served` marks an area Brags has not onboarded businesses in
           * yet, which is not the same as having nothing to show: listings
           * marked Worldwide still match, as do businesses whose country or
           * city does. Presenting it as an error turned a browsable place
           * into a dead end, so the copy is neutral and the action stays.
           */}
          {/*
           * `is_served` marks an area Brags has not onboarded businesses in
           * yet, which is not the same as having nothing to show: listings
           * marked Worldwide still match, as do businesses whose country or
           * city does. Presenting it as an error turned a browsable place
           * into a dead end, so the copy is neutral and the action stays.
           */}
          {!resolved.is_served && (
            <p className="mt-1.5 text-[11px] text-slate-500">
              Apply Location to browse listings and businesses for this area.
            </p>
          )}
        </div>
      )}

      {/* Scope cards: a two-column row of equal halves. */}
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {SCOPES.map(({ value, icon: Icon, hint }) => {
          const active = location === value
          return (
            <button
              key={value}
              type="button"
              onClick={() => setDraft(value)}
              aria-pressed={active}
              className={cn(
                'flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3.5 transition',
                draft === value
                  ? 'border-accent-500 bg-accent-soft'
                  : 'border-tile-border hover:bg-tile bg-white',
              )}
            >
              <Icon
                className={cn('h-5 w-5', draft === value ? 'text-accent-600' : 'text-slate-500')}
                aria-hidden="true"
              />
              <span className="text-navy-800 text-[13px] font-bold">{value}</span>
              <span className="text-[11px] text-slate-500">{hint}</span>
              {active && (
                <span className="text-accent-600 inline-flex items-center gap-1 text-[10px] font-semibold">
                  <FaCheck className="h-2.5 w-2.5" aria-hidden="true" />
                  Current
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Popular cities, served by `locations/popular` alongside the radius
          options, so both are CMS-managed rather than hard-coded. */}
      {(popularLocations.length > 0 || popularStatus === 'loading' || popularError) && (
        <div className="mt-5">
          <p className="text-[11px] font-bold tracking-[0.08em] text-slate-500 uppercase">
            Popular cities
          </p>

          {popularError ? (
            <p className="mt-2 text-[12px] text-slate-500">
              Could not load cities.{' '}
              <button
                type="button"
                onClick={() => void dispatch(loadPopularLocations())}
                className="font-semibold underline underline-offset-2"
              >
                Try again
              </button>
            </p>
          ) : popularStatus === 'loading' && popularLocations.length === 0 ? (
            <div className="mt-2 flex flex-wrap gap-2" aria-busy="true">
              {Array.from({ length: 6 }, (_, index) => (
                <span key={index} className="h-7 w-20 animate-pulse rounded-full bg-slate-100" />
              ))}
            </div>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {popularLocations.map((city) => (
                <button
                  key={city.slug || city.name}
                  type="button"
                  onClick={() => setDraft(city.name)}
                  aria-pressed={draft === city.name}
                  className={cn(
                    'rounded-full px-3 py-1.5 text-[12px] font-semibold transition',
                    draft === city.name
                      ? 'bg-accent-500 text-white'
                      : 'bg-tile text-navy-800 hover:bg-tile-hover',
                  )}
                >
                  {city.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/*
       * Radius. One balanced row, greyed out for the unbounded scopes: those
       * are scopes, not points, so a distance from them means nothing.
       */}
      <fieldset className="mt-5" disabled={!radiusApplies}>
        <legend className="text-[13px] font-semibold text-slate-700">Search radius</legend>
        <div
          className="mt-2 grid gap-2"
          style={{ gridTemplateColumns: `repeat(${Math.max(radiusOptions.length, 1)}, 1fr)` }}
        >
          {radiusOptions.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => dispatch(setSearchRadius(option))}
              aria-pressed={radiusApplies && activeRadius === option}
              className={cn(
                'rounded-full py-2 text-[12px] font-bold transition',
                'disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400',
                radiusApplies && activeRadius === option
                  ? 'bg-accent-500 text-white'
                  : 'bg-tile text-navy-800 hover:bg-tile-hover',
              )}
            >
              {option} {radiusUnit === 'miles' ? 'mi' : radiusUnit}
            </button>
          ))}
        </div>

        <p className="mt-2 text-[12px] text-slate-500" data-testid="radius-hint">
          {!radiusApplies
            ? `A ${draft} search is not bounded by a distance.`
            : activeRadius === null
              ? 'Choose how far to search.'
              : radiusAnchor !== null
                ? `Showing stores within ${activeRadius} ${radiusUnit} of ${radiusAnchor}.`
                : `Showing stores within ${activeRadius} ${radiusUnit} once you choose a place.`}
        </p>
      </fieldset>

      {/*
       * The single commit point. Nothing above re-queries on its own: picking
       * a scope, a city or a radius stages a choice, and only this button
       * applies it, so the page behind the sheet is not refetched three times
       * while someone makes up their mind.
       */}
      <button
        type="button"
        onClick={() => choose(draft)}
        disabled={busy}
        className="bg-navy-800 hover:bg-navy-900 mt-5 w-full rounded-full py-3 text-[14px] font-bold text-white transition disabled:opacity-60"
      >
        Apply Location
      </button>
    </Modal>
  )
}
