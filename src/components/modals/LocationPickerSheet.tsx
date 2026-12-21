import { Modal } from '@/components/modals/Modal'
import { searchLocations } from '@/data/homeContent'
import { cn } from '@/lib/cn'
import { useState } from 'react'
import { FaCheck, FaLocationCrosshairs } from 'react-icons/fa6'

const RADIUS_OPTIONS = ['5 miles', '10 miles', '25 miles', '50 miles']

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
  const [radius, setRadius] = useState(RADIUS_OPTIONS[1])
  const [postcode, setPostcode] = useState('')

  const choose = (value: string) => {
    onLocationChange(value)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Choose a location" variant="sheet">
      <button
        type="button"
        onClick={() => choose('Near Me')}
        className="bg-tile hover:bg-tile-hover flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition"
      >
        <span className="text-accent-500 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white">
          <FaLocationCrosshairs className="h-4 w-4" aria-hidden="true" />
        </span>
        <span>
          <span className="text-navy-800 block text-[13px] font-bold">Use my current location</span>
          <span className="block text-[12px] text-slate-500">Results nearest to you first</span>
        </span>
      </button>

      <label className="mt-4 block">
        <span className="text-[13px] font-semibold text-slate-700">Town, city or postcode</span>
        <input
          value={postcode}
          onChange={(e) => setPostcode(e.target.value)}
          placeholder="e.g. Nottingham or NG1 1AA"
          className="focus:border-accent-500 mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3 text-[14px] outline-none"
        />
      </label>

      <fieldset className="mt-4">
        <legend className="text-[13px] font-semibold text-slate-700">Search radius</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {RADIUS_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setRadius(option)}
              aria-pressed={radius === option}
              className={cn(
                'rounded-full px-3 py-1.5 text-[12px] font-semibold transition',
                radius === option
                  ? 'bg-navy-700 text-white'
                  : 'bg-tile text-navy-800 hover:bg-tile-hover',
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </fieldset>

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
