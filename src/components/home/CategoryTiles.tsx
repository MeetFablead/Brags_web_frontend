import { categoryTiles } from '@/data/homeContent'
import { slugify } from '@/lib/slug'
import { Link } from 'react-router-dom'

export function CategoryTiles() {
  return (
    <section aria-label="Categories">
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-9">
        {categoryTiles.map(({ name, icon: Icon, colour }) => (
          <li key={name}>
            <Link
              to={`/category/${slugify(name)}`}
              className="bg-tile hover:bg-tile-hover flex h-full flex-col items-center justify-center gap-1.5 rounded-lg px-2 py-3.5 text-center transition lg:py-5"
            >
              <Icon className={`h-[22px] w-[22px] ${colour}`} aria-hidden="true" />
              <span className="text-[11px] leading-tight font-semibold text-slate-800">{name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
