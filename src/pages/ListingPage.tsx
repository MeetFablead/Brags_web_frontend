import { fetchVideoByBragTag } from '@/api/catalogue'
import { ListingDetailPanel } from '@/components/catalogue/ListingDetailPanel'
import { SeoHead } from '@/components/common/SeoHead'
import { BackButton } from '@/components/layout/BackButton'
import { getListing } from '@/data/listingContent'
import { listingSlug, parseListingParam } from '@/lib/bragTag'
import { videoToListingDetail } from '@/lib/videoListing'
import { useAppDispatch, useAppSelector } from '@/store'
import { recordListingView } from '@/store/recentlyViewedSlice'
import {
  fetchVideoDetail,
  selectVideoDetail,
  selectVideoDetailError,
  selectVideoDetailStatus,
} from '@/store/catalogueSlice'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

export function ListingPage() {
  const { id } = useParams()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const detail = useAppSelector(selectVideoDetail)
  const status = useAppSelector(selectVideoDetailStatus)
  const error = useAppSelector(selectVideoDetailError)

  /*
   * The route carries either the public BragTag slug
   * (`garden-furniture-BR000139`) or, from an older link, the bare database id
   * (`139`). Anything else falls back to the static fixture rather than
   * calling the API with a bad path.
   */
  const route = useMemo(() => parseListingParam(id ?? ''), [id])
  /** The id a BragTag resolved to, once the lookup has returned. */
  const [resolvedId, setResolvedId] = useState<number | null>(null)
  const [tagMissing, setTagMissing] = useState(false)

  const numericId = route.id ?? resolvedId

  // A BragTag has to be turned into an id before the detail can be fetched.
  useEffect(() => {
    if (!route.bragTag) {
      setResolvedId(null)
      setTagMissing(false)
      return
    }

    const controller = new AbortController()
    setTagMissing(false)
    fetchVideoByBragTag(route.bragTag, controller.signal)
      .then((item) => {
        if (controller.signal.aborted) return
        if (item) setResolvedId(item.id)
        else setTagMissing(true)
      })
      .catch(() => {
        if (!controller.signal.aborted) setTagMissing(true)
      })

    return () => controller.abort()
  }, [route.bragTag])

  useEffect(() => {
    if (numericId !== null) {
      void dispatch(fetchVideoDetail(numericId))
    }
  }, [dispatch, numericId])

  // Opening a listing is what makes it "recently viewed". Tracking is passive:
  // a failure is swallowed in the thunk rather than shown on the page.
  useEffect(() => {
    if (numericId !== null) {
      void dispatch(recordListingView(numericId))
    }
  }, [dispatch, numericId])

  // While moving between listings the store still holds the previous one.
  const current = detail !== null && numericId !== null && detail.id === numericId ? detail : null

  /*
   * An old `/listing/139` link keeps working, but the canonical BragTag URL
   * replaces it in history once the record arrives, so sharing from here
   * passes on the permanent reference rather than an internal id. `replace`
   * keeps the Back button pointing at wherever the consumer came from.
   */
  useEffect(() => {
    if (!current || id === undefined) return
    const tag = current.brags_tag?.trim()
    if (!tag || current.is_web_card) return

    const canonical = listingSlug(String(current.id), current.title || current.caption, tag)
    if (canonical !== id) {
      navigate(`/listing/${canonical}`, { replace: true })
    }
  }, [current, id, navigate])

  const listing = useMemo(() => (current ? videoToListingDetail(current) : null), [current])

  /** A BragTag still being turned into an id reads as loading, not as absent. */
  const isResolvingTag = route.bragTag !== undefined && resolvedId === null && !tagMissing

  const isLoading =
    listing === null && (isResolvingTag || (numericId !== null && status === 'loading'))
  const failed =
    listing === null && (tagMissing || (numericId !== null && status === 'failed'))

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 pt-4 pb-10">
      <SeoHead seo={current?.seo} />
      <div className="mb-4 flex items-center gap-3">
        <BackButton fallback="/search" />
        <span className="text-[13px] font-semibold text-slate-500">Back</span>
      </div>

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
        >
          {error}
          {numericId !== null && (
            <>
              {' '}
              <button
                type="button"
                onClick={() => void dispatch(fetchVideoDetail(numericId))}
                className="font-semibold underline underline-offset-2"
              >
                Try again
              </button>
            </>
          )}
        </p>
      )}

      {isLoading ? (
        <section
          aria-busy="true"
          className="bg-tile rounded-2xl border border-slate-200 p-4 sm:p-5"
        >
          <div className="h-5 w-48 animate-pulse rounded bg-slate-200" />
          <div className="mt-4 grid gap-6 rounded-xl bg-white p-4 lg:grid-cols-2 lg:gap-8 lg:p-6">
            <div className="aspect-square animate-pulse rounded-xl bg-slate-200" />
            <div className="flex flex-col gap-3">
              <div className="h-3 w-32 animate-pulse rounded bg-slate-100" />
              <div className="h-7 w-3/4 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-40 animate-pulse rounded bg-slate-100" />
              <div className="h-8 w-28 animate-pulse rounded bg-slate-200" />
              <div className="h-24 w-full animate-pulse rounded-xl bg-slate-100" />
              <div className="h-11 w-full animate-pulse rounded-full bg-slate-200" />
            </div>
          </div>
          <p className="mt-4 text-[13px] text-slate-500">Loading listing...</p>
        </section>
      ) : failed ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <h1 className="text-lg font-extrabold text-slate-900">Listing unavailable</h1>
          <p className="mt-2 text-[13px] text-slate-500">
            This listing may have been removed, or its business membership may have expired.
          </p>
        </section>
      ) : (
        // A non-numeric route id still renders the static example listing.
        <ListingDetailPanel listing={listing ?? getListing(id)} />
      )}
    </div>
  )
}
