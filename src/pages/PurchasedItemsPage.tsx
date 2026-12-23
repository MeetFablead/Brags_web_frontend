import { PageHeader } from '@/components/layout/PageHeader'
import { useAppDispatch, useAppSelector } from '@/store'
import { unmarkPurchased } from '@/store/purchasedSlice'
import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FaArrowUpRightFromSquare, FaClockRotateLeft, FaRotateLeft } from 'react-icons/fa6'

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function PurchasedItemsPage() {
  const items = useAppSelector((state) => state.purchased.items)
  const dispatch = useAppDispatch()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<'recent' | 'az' | 'za'>('recent')

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = q
      ? items.filter(
          ({ listing }) =>
            listing.title.toLowerCase().includes(q) ||
            listing.businessName.toLowerCase().includes(q),
        )
      : [...items]

    if (sort === 'az') list.sort((a, b) => a.listing.title.localeCompare(b.listing.title))
    if (sort === 'za') list.sort((a, b) => b.listing.title.localeCompare(a.listing.title))
    return list
  }, [items, query, sort])

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="My Purchases"
        subtitle={`${items.length} ${items.length === 1 ? 'item' : 'items'} you have marked as purchased`}
        crumbs={[{ label: 'Account', to: '/account' }, { label: 'My Purchases' }]}
      />

      {items.length > 0 && (
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by item or business..."
              aria-label="Search purchases"
              className="focus:border-accent-500 h-10 w-full rounded-full border border-slate-300 bg-white pr-4 pl-9 text-[13px] outline-none"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as 'recent' | 'az' | 'za')}
            aria-label="Sort purchases"
            className="h-10 rounded-full border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-700 outline-none"
          >
            <option value="recent">Most recent</option>
            <option value="az">Name: A to Z</option>
            <option value="za">Name: Z to A</option>
          </select>
        </div>
      )}

      <p className="bg-tile text-navy-800 mb-4 rounded-lg px-4 py-2.5 text-[12px] font-medium">
        You mark these yourself. Brags does not confirm or verify purchases made on a
        business&rsquo;s website.
      </p>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
          <span className="bg-tile text-accent-500 mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full">
            <FaClockRotateLeft className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="text-navy-800 text-base font-bold">No purchases recorded</h2>
          <p className="mt-1 text-[13px] text-slate-500">
            Use &ldquo;Mark as purchased&rdquo; in your Basket to keep a record here.
          </p>
          <Link
            to="/basket"
            className="bg-accent-500 hover:bg-accent-600 mt-4 inline-block rounded-full px-5 py-2.5 text-[13px] font-bold text-white transition"
          >
            Go to Basket
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {filteredItems.map(({ listing, markedAt }) => (
            <li
              key={listing.id}
              className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white p-3"
            >
              <Link to={`/listing/${listing.id}`} className="shrink-0">
                <img
                  src={listing.imageUrl}
                  alt=""
                  className="h-16 w-16 rounded-lg bg-slate-100 object-cover sm:h-20 sm:w-20"
                />
              </Link>

              <div className="min-w-0 flex-1">
                <Link
                  to={`/listing/${listing.id}`}
                  className="hover:text-accent-600 text-[14px] font-bold text-slate-900"
                >
                  {listing.title}
                </Link>
                <p className="mt-0.5 text-[12px] text-slate-500">{listing.businessName}</p>
                <p className="mt-1 text-[11px] text-slate-400">
                  Marked purchased {dateFormat.format(markedAt)}
                </p>
              </div>

              <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto">
                <button
                  type="button"
                  className="hover:border-accent-400 flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-[12px] font-semibold text-slate-700 transition"
                >
                  <FaArrowUpRightFromSquare className="h-3 w-3" aria-hidden="true" />
                  Buy again
                </button>

                <button
                  type="button"
                  onClick={() => dispatch(unmarkPurchased(listing.id))}
                  aria-label={`Remove ${listing.title} from Purchased Items`}
                  className="grid h-9 w-9 place-items-center rounded-full border border-slate-300 text-slate-500 transition hover:border-red-300 hover:text-red-500"
                >
                  <FaRotateLeft className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
