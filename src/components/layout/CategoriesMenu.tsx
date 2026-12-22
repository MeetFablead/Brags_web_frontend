import { categoryTiles } from '@/data/homeContent'
import { slugify } from '@/lib/slug'
import { ArrowRight } from 'lucide-react'
import type { PointerEventHandler } from 'react'
import { Link } from 'react-router-dom'

interface CategoriesMenuProps {
  onNavigate: () => void
  onPointerEnter?: PointerEventHandler<HTMLDivElement>
  onPointerLeave?: PointerEventHandler<HTMLDivElement>
}

/**
 * Full-width menu listing every category with its subcategories (brief §04).
 * Rendered by MainNav, which owns the open state and dismissal.
 */
export function CategoriesMenu({
  onNavigate,
  onPointerEnter,
  onPointerLeave,
}: CategoriesMenuProps) {
  return (
    <div
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      className="absolute inset-x-0 top-full z-40 border-t border-slate-200 bg-white shadow-xl"
    >
      <div className="mx-auto max-w-[1280px] px-4 py-6">
        <div className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
          {categoryTiles.map(({ name, icon: Icon, colour, subcategories }) => {
            const slug = slugify(name)

            return (
              <div key={name}>
                <Link
                  to={`/category/${slug}`}
                  onClick={onNavigate}
                  className="hover:text-accent-600 flex items-center gap-2 text-[13px] font-bold text-slate-900"
                >
                  <Icon className={`h-4 w-4 shrink-0 ${colour}`} aria-hidden="true" />
                  {name}
                </Link>

                <ul className="mt-2 space-y-1.5 border-l border-slate-200 pl-3">
                  {subcategories.map((subcategory) => (
                    <li key={subcategory}>
                      <Link
                        to={`/category/${slug}?sub=${encodeURIComponent(subcategory)}`}
                        onClick={onNavigate}
                        className="hover:text-accent-600 block text-[12px] text-slate-600 transition"
                      >
                        {subcategory}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>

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
