import swipeHandIcon from '@/assets/bottombarlogo.png'
import { ExploreShnoupSheet } from '@/components/modals/ExploreShnoupSheet'
import { LocationPickerSheet } from '@/components/modals/LocationPickerSheet'
import { useAppDispatch, useAppSelector } from '@/store'
import { selectSelectedLocation, setSelectedLocation } from '@/store/locationSlice'
import { ArrowRight, ChevronDown, MapPin } from 'lucide-react'
import { useState } from 'react'

/**
 * The location pill and Explore Shnoup button that sit above the hero.
 *
 * Below `lg` only: the desktop header carries the same location control and the
 * main nav carries Explore Shnoup, so showing this there would be a second copy
 * of both. On a phone neither of those is visible, which left no way at all to
 * change location — this row is the only one.
 */
export function LocationScopeRow() {
  const dispatch = useAppDispatch()
  const location = useAppSelector(selectSelectedLocation)
  const [locationOpen, setLocationOpen] = useState(false)
  const [shnoupOpen, setShnoupOpen] = useState(false)

  return (
    <>
      <div className="flex items-center justify-between gap-3 lg:hidden">
        <button
          type="button"
          onClick={() => setLocationOpen(true)}
          aria-haspopup="dialog"
          className="text-navy-800 flex min-w-0 items-center gap-1.5 text-[13px] font-bold"
        >
          <MapPin className="text-accent-500 h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{location}</span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => setShnoupOpen(true)}
          aria-haspopup="dialog"
          className="bg-navy-800 hover:bg-navy-900 flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-bold text-white transition"
        >
          <img
            src={swipeHandIcon}
            alt=""
            aria-hidden="true"
            className="h-4 w-4 shrink-0 object-contain"
          />
          Explore Shnoup
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <LocationPickerSheet
        open={locationOpen}
        onClose={() => setLocationOpen(false)}
        location={location}
        onLocationChange={(next) => dispatch(setSelectedLocation(next))}
      />
      <ExploreShnoupSheet open={shnoupOpen} onClose={() => setShnoupOpen(false)} />
    </>
  )
}
