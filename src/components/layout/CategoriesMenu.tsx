import { categoryIcon } from '@/lib/categoryIcons'
import { cn } from '@/lib/cn'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  fetchCategories,
  selectCategories,
  selectCategoriesError,
  selectCategoriesStatus,
} from '@/store/catalogueSlice'
import { ArrowRight } from 'lucide-react'
import { useEffect, type PointerEventHandler } from 'react'
import { Link } from 'react-router-dom'

interface CategoriesMenuProps {
  onNavigate: () => void
  onPointerEnter?: PointerEventHandler<HTMLDivElement>
  onPointerLeave?: PointerEventHandler<HTMLDivElement>
}

/** Subcategories shown per column before the menu sends you to the full list. */
const MAX_SUBCATEGORIES = 5

/**
 * Full-width menu listing every category with its subcategories (brief §04).
 * Rendered by MainNav, which owns the open state and dismissal.
 */
export function CategoriesMenu({
  onNavigate,
  onPointerEnter,
  onPointerLeave,
}: CategoriesMenuProps) {
  const dispatch = useAppDispatch()
  const categories = useAppSelector(selectCategories)
  const status = useAppSelector(selectCategoriesStatus)
  const error = useAppSelector(selectCategoriesError)
  const isLoading = status === 'loading'

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchCategories())
    }
  }, [dispatch, status])

  return (
    <div
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      className="absolute inset-x-0 top-full z-40 border-t border-slate-200 bg-white shadow-xl"
    >
      <div className="mx-auto max-w-[1280px] px-4 py-6">
        {error && (
          <p
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
          >
            {error}{' '}
            <button
              type="button"
              onClick={() => void dispatch(fetchCategories())}
              className="font-bold underline"
            >
              Try again
            </button>
          </p>
        )}

        {isLoading && categories.length === 0 ? (
          <div
            aria-busy="true"
            aria-label="Loading categories"
            className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:grid-cols-5"
          >
            {Array.from({ length: 10 }, (_, column) => (
              <div key={column} className="space-y-2">
                <div className="h-3.5 w-28 animate-pulse rounded bg-slate-200" />
                <div className="space-y-1.5 border-l border-slate-200 pl-3">
                  {Array.from({ length: MAX_SUBCATEGORIES }, (_, row) => (
                    <div key={row} className="h-3 w-20 animate-pulse rounded bg-slate-100" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((category) => {
              const { Icon, chipClass } = categoryIcon(category.slug)

              return (
                <div key={category.id}>
                  <Link
                    to={`/category/${category.slug}`}
                    onClick={onNavigate}
                    className="hover:text-accent-600 flex items-center gap-2 text-[13px] font-bold text-slate-900"
                  >
                    <span
                      className={cn(
                        'grid h-6 w-6 shrink-0 place-items-center rounded-md',
                        chipClass,
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    {category.name}
                  </Link>

                  {category.children.length > 0 && (
                    <ul className="mt-2 space-y-1.5 border-l border-slate-200 pl-3">
                      {category.children.slice(0, MAX_SUBCATEGORIES).map((child) => (
                        <li key={child.id}>
                          <Link
                            to={`/category/${category.slug}?sub=${encodeURIComponent(child.slug)}`}
                            onClick={onNavigate}
                            className="hover:text-accent-600 block text-[12px] text-slate-600 transition"
                          >
                            {child.name}
                          </Link>
                        </li>
                      ))}

                      <li>
                        <Link
                          to={`/category/${category.slug}`}
                          onClick={onNavigate}
                          className="text-accent-500 hover:text-accent-600 block pt-0.5 text-[12px] font-semibold transition"
                        >
                          Explore All
                        </Link>
                      </li>
                    </ul>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {status === 'succeeded' && categories.length === 0 && (
          <p className="text-[13px] text-slate-500">No categories are available right now.</p>
        )}

        <div className="mt-6 border-t border-slate-200 pt-4">
          <Link
            to="/categories"
            onClick={onNavigate}
            className="text-accent-500 hover:text-accent-600 flex w-fit items-center gap-1.5 text-[12px] font-semibold transition"
          >
            Browse every category and subcategory
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  )
}
