import { Modal } from '@/components/modals/Modal'
import { categoryTiles } from '@/data/homeContent'
import { cn } from '@/lib/cn'
import { emptyFilters, type SearchFilters } from '@/lib/searchFilters'

interface FilterSheetProps {
  open: boolean
  onClose: () => void
  filters: SearchFilters
  onChange: (filters: SearchFilters) => void
}

/** Shared "Filter Sheet" modal: Category, Price range, Shnoupons-only. */
export function FilterSheet({ open, onClose, filters, onChange }: FilterSheetProps) {
  const set = <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) =>
    onChange({ ...filters, [key]: value })

  return (
    <Modal open={open} onClose={onClose} title="Filters" variant="sheet">
      <fieldset>
        <legend className="text-[13px] font-bold text-slate-900">Category</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {['All categories', ...categoryTiles.map((tile) => tile.name)].map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => set('category', name)}
              aria-pressed={filters.category === name}
              className={cn(
                'rounded-full px-3 py-1.5 text-[12px] font-semibold transition',
                filters.category === name
                  ? 'bg-navy-700 text-white'
                  : 'bg-tile text-navy-800 hover:bg-tile-hover',
              )}
            >
              {name}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-5 border-t border-slate-200 pt-4">
        <legend className="text-[13px] font-bold text-slate-900">Price range</legend>
        <div className="mt-2 flex items-center gap-3">
          <label className="flex-1">
            <span className="sr-only">Minimum price</span>
            <input
              type="number"
              min={0}
              inputMode="numeric"
              value={filters.minPrice}
              onChange={(e) => set('minPrice', e.target.value)}
              placeholder="£ Min"
              className="focus:border-accent-500 h-10 w-full rounded-lg border border-slate-300 px-3 text-[13px] outline-none"
            />
          </label>
          <span className="text-[13px] text-slate-400">to</span>
          <label className="flex-1">
            <span className="sr-only">Maximum price</span>
            <input
              type="number"
              min={0}
              inputMode="numeric"
              value={filters.maxPrice}
              onChange={(e) => set('maxPrice', e.target.value)}
              placeholder="£ Max"
              className="focus:border-accent-500 h-10 w-full rounded-lg border border-slate-300 px-3 text-[13px] outline-none"
            />
          </label>
        </div>
      </fieldset>

      <div className="mt-5 flex items-center justify-between gap-4 border-t border-slate-200 pt-4">
        <div>
          <p className="text-[13px] font-bold text-slate-900">Shnoupons only</p>
          <p className="mt-0.5 text-[12px] text-slate-500">Show listings with an offer attached</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={filters.shnouponsOnly}
          aria-label="Shnoupons only"
          onClick={() => set('shnouponsOnly', !filters.shnouponsOnly)}
          className={cn(
            'relative h-6 w-11 shrink-0 rounded-full transition',
            filters.shnouponsOnly ? 'bg-accent-500' : 'bg-slate-300',
          )}
        >
          <span
            className={cn(
              'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all',
              filters.shnouponsOnly ? 'left-[22px]' : 'left-0.5',
            )}
          />
        </button>
      </div>

      <div className="mt-6 flex gap-3 border-t border-slate-200 pt-4">
        <button
          type="button"
          onClick={() => onChange(emptyFilters)}
          className="hover:border-accent-400 flex-1 rounded-full border border-slate-300 py-2.5 text-[13px] font-semibold text-slate-700 transition"
        >
          Clear all
        </button>
        <button
          type="button"
          onClick={onClose}
          className="bg-accent-500 hover:bg-accent-600 flex-1 rounded-full py-2.5 text-[13px] font-bold text-white transition"
        >
          Show results
        </button>
      </div>
    </Modal>
  )
}
