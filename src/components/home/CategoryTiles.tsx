import { categoryIcon, MORE_ICON } from '@/lib/categoryIcons'
import { cn } from '@/lib/cn'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  fetchCategories,
  selectCategories,
  selectCategoriesError,
  selectCategoriesStatus,
} from '@/store/catalogueSlice'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'

/** Tiles in the row, counting the "More" tile that closes it. */
const MAX_TILES = 8

const TILE_CLASS =
  'flex h-full flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-3.5 text-center shadow-sm transition hover:border-slate-300 hover:shadow-md lg:py-4'

const CHIP_CLASS = 'grid h-10 w-10 shrink-0 place-items-center rounded-xl'

const LABEL_CLASS = 'line-clamp-2 text-[11px] leading-tight font-semibold text-slate-800'

const GRID_CLASS = 'grid grid-cols-4 gap-2.5 sm:grid-cols-6 lg:grid-cols-8'

/** Top-level categories shown as tiles beneath the hero (brief §04). */
export function CategoryTiles() {
  const dispatch = useAppDispatch()
  const categories = useAppSelector(selectCategories)
  const status = useAppSelector(selectCategoriesStatus)
  const error = useAppSelector(selectCategoriesError)

  useEffect(() => {
    if (status === 'idle') {
      void dispatch(fetchCategories())
    }
  }, [dispatch, status])

  // The last tile is given over to "More" whenever there are more categories
  // than fit, so nothing is silently dropped.
  const overflowing = categories.length > MAX_TILES
  const visible = overflowing ? categories.slice(0, MAX_TILES - 1) : categories

  if (status === 'loading' && categories.length === 0) {
    return (
      <section aria-label="Categories" aria-busy="true">
        <ul className={GRID_CLASS}>
          {Array.from({ length: MAX_TILES }, (_, index) => (
            <li key={index}>
              <div className={TILE_CLASS}>
                <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
                <div className="h-2.5 w-12 animate-pulse rounded bg-slate-100" />
              </div>
            </li>
          ))}
        </ul>
      </section>
    )
  }

  return (
    <section aria-label="Categories">
      {error && (
        <p
          role="alert"
          className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
        >
          {error}{' '}
          <button
            type="button"
            onClick={() => void dispatch(fetchCategories())}
            className="font-semibold underline underline-offset-2"
          >
            Try again
          </button>
        </p>
      )}

      {visible.length > 0 && (
        <ul className={GRID_CLASS}>
          {visible.map((category) => {
            const { Icon, chipClass } = categoryIcon(category.slug)

            return (
              <li key={category.id}>
                <Link to={`/category/${category.slug}`} className={TILE_CLASS}>
                  <span className={cn(CHIP_CLASS, chipClass)}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className={LABEL_CLASS}>{category.name}</span>
                </Link>
              </li>
            )
          })}

          {overflowing && (
            <li>
              <Link to="/categories" className={TILE_CLASS}>
                <span className={cn(CHIP_CLASS, MORE_ICON.chipClass)}>
                  <MORE_ICON.Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className={LABEL_CLASS}>More</span>
              </Link>
            </li>
          )}
        </ul>
      )}
    </section>
  )
}
