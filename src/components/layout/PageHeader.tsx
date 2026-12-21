import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import { BackButton } from './BackButton'

export interface Crumb {
  label: string
  to?: string
}

interface PageHeaderProps {
  title: string
  subtitle?: string
  crumbs?: Crumb[]
  /** Set false to hide the back arrow. */
  back?: boolean
  /** Where the back arrow goes when there is no history to pop. */
  backTo?: string
}

export function PageHeader({
  title,
  subtitle,
  crumbs = [],
  back = true,
  backTo = '/',
}: PageHeaderProps) {
  return (
    <div className="mb-5">
      <nav aria-label="Breadcrumb" className="mb-2 flex flex-wrap items-center gap-1">
        <Link to="/" className="hover:text-accent-600 text-[12px] text-slate-500 transition">
          Home
        </Link>
        {crumbs.map((crumb) => (
          <span key={crumb.label} className="flex items-center gap-1">
            <ChevronRight className="h-3 w-3 text-slate-400" aria-hidden="true" />
            {crumb.to ? (
              <Link
                to={crumb.to}
                className="hover:text-accent-600 text-[12px] text-slate-500 transition"
              >
                {crumb.label}
              </Link>
            ) : (
              <span className="text-navy-800 text-[12px] font-semibold">{crumb.label}</span>
            )}
          </span>
        ))}
      </nav>

      <div className="flex items-center gap-3">
        {back && <BackButton fallback={backTo} />}
        <h1 className="text-navy-800 text-xl font-extrabold sm:text-2xl">{title}</h1>
      </div>
      {subtitle && <p className="mt-1 text-[13px] text-slate-500">{subtitle}</p>}
    </div>
  )
}
