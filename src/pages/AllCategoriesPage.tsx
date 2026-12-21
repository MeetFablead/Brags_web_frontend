import { PageHeader } from '@/components/layout/PageHeader'
import { categoryTiles } from '@/data/homeContent'
import { slugify } from '@/lib/slug'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

/**
 * Screen 3 — All Categories & Subcategories. Every subcategory chip links
 * straight into a filtered Search.
 */
export function AllCategoriesPage() {
  const subcategoryCount = categoryTiles.reduce(
    (total, tile) => total + tile.subcategories.length,
    0,
  )

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="All categories"
        subtitle={`${categoryTiles.length} categories · ${subcategoryCount} subcategories`}
        crumbs={[{ label: 'All categories' }]}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categoryTiles.map(({ name, icon: Icon, colour, subcategories }) => {
          const slug = slugify(name)

          return (
            <section
              key={name}
              className="hover:border-accent-400 rounded-xl border border-slate-200 bg-white p-5 transition hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                <span className="bg-tile grid h-11 w-11 shrink-0 place-items-center rounded-lg">
                  <Icon className={`h-5 w-5 ${colour}`} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-[15px] font-extrabold text-slate-900">
                    <Link to={`/category/${slug}`} className="hover:text-accent-600">
                      {name}
                    </Link>
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    {subcategories.length} subcategories
                  </p>
                </div>
              </div>

              <ul className="mt-3.5 flex flex-wrap gap-2">
                {subcategories.map((sub) => (
                  <li key={sub}>
                    <Link
                      to={`/search?q=${encodeURIComponent(sub)}&category=${encodeURIComponent(name)}`}
                      className="bg-tile text-navy-800 hover:bg-tile-hover block rounded-full px-3 py-1.5 text-[12px] font-semibold transition"
                    >
                      {sub}
                    </Link>
                  </li>
                ))}
              </ul>

              <Link
                to={`/category/${slug}`}
                className="text-accent-500 hover:text-accent-600 mt-4 flex w-fit items-center gap-1.5 text-[12px] font-bold transition"
              >
                Browse {name}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </section>
          )
        })}
      </div>
    </div>
  )
}
