import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-20 text-center">
      <p className="text-accent-500 text-5xl font-extrabold">404</p>
      <h1 className="text-navy-800 mt-3 text-2xl font-extrabold">
        We couldn&rsquo;t find that page
      </h1>
      <p className="mt-2 text-[13px] text-slate-500">
        The link may be out of date, or the listing may no longer be published.
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="bg-accent-500 hover:bg-accent-600 rounded-full px-6 py-2.5 text-[13px] font-bold text-white transition"
        >
          Back to homepage
        </Link>
        <Link
          to="/help"
          className="hover:border-accent-400 rounded-full border border-slate-300 bg-white px-6 py-2.5 text-[13px] font-semibold text-slate-700 transition"
        >
          Visit help centre
        </Link>
      </div>
    </div>
  )
}
