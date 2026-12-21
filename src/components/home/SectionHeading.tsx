import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

interface SectionHeadingProps {
  id: string
  title: string
  actionLabel?: string
  actionTo?: string
}

/** Shared heading row, matching the "Latest Shnoupons" treatment. */
export function SectionHeading({ id, title, actionLabel, actionTo }: SectionHeadingProps) {
  return (
    <div className="mb-3 flex items-center justify-between gap-4">
      <h2 id={id} className="text-lg font-extrabold text-slate-900">
        {title}
      </h2>

      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="text-accent-500 hover:text-accent-600 flex shrink-0 items-center gap-1 text-[12px] font-semibold transition"
        >
          {actionLabel}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}
