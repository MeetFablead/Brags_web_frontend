import { PageHeader } from '@/components/layout/PageHeader'
import { isLegalSlug, LEGAL_SLUGS, type LegalSlug } from '@/api/legal'
import { cn } from '@/lib/cn'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  clearLegalError,
  loadLegalDocument,
  selectLegalError,
  selectLegalStatus,
} from '@/store/legalSlice'
import { useEffect } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'

/** Fallback titles for the side nav, used before each document has loaded. */
const NAV_TITLES: Record<LegalSlug, string> = {
  privacy: 'Privacy Policy',
  terms: 'Terms & Conditions',
  cookies: 'Cookie Policy',
  accessibility: 'Accessibility Statement',
  'modern-slavery': 'Modern Slavery Statement',
}

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

function formatUpdated(iso: string): string | null {
  const parsed = Date.parse(iso)
  return Number.isNaN(parsed) ? null : dateFormat.format(parsed)
}

/** Screen 20 — Legal / Privacy / Terms, one route per document. */
export function LegalPage() {
  const slug = useLocation().pathname.replace('/', '')
  const dispatch = useAppDispatch()

  const valid = isLegalSlug(slug)
  const doc = useAppSelector((state) =>
    valid ? state.legal.documents[slug] : undefined,
  )
  const status = useAppSelector(selectLegalStatus)
  const error = useAppSelector(selectLegalError)
  const activeSlug = useAppSelector((state) => state.legal.activeSlug)

  useEffect(() => {
    if (!valid) return
    const promise = dispatch(loadLegalDocument(slug))
    return () => promise.abort()
  }, [dispatch, slug, valid])

  if (!valid) return <Navigate to="/privacy" replace />

  // Status is global to the slice, so it only describes this page while this
  // slug is the one in flight.
  const isLoading = status === 'loading' && activeSlug === slug && !doc
  const visibleError = activeSlug === slug ? error : null
  const updated = doc ? formatUpdated(doc.last_updated) : null
  const title = doc?.title ?? NAV_TITLES[slug]

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title={title}
        subtitle={updated ? `Last updated ${updated}` : 'Legal document'}
        crumbs={[{ label: 'Legal' }, { label: title }]}
      />

      <div className="grid gap-6 lg:grid-cols-4">
        <nav aria-label="Legal documents" className="lg:order-2">
          <ul className="no-scrollbar flex gap-2 overflow-x-auto lg:sticky lg:top-4 lg:flex-col lg:gap-1.5">
            {LEGAL_SLUGS.map((key) => {
              const active = key === slug

              return (
                <li key={key}>
                  <Link
                    to={`/${key}`}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'block rounded-lg px-3.5 py-2 text-[13px] font-semibold whitespace-nowrap transition',
                      active
                        ? 'bg-navy-700 text-white'
                        : 'bg-tile text-navy-800 hover:bg-tile-hover',
                    )}
                  >
                    {NAV_TITLES[key]}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <article className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7 lg:order-1 lg:col-span-3">
          {visibleError !== null && (
            <div
              role="alert"
              className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700"
            >
              <span className="flex-1">{visibleError}</span>
              <button
                type="button"
                onClick={() => void dispatch(loadLegalDocument(slug))}
                className="font-semibold underline underline-offset-2"
              >
                Try again
              </button>
              <button
                type="button"
                onClick={() => dispatch(clearLegalError())}
                className="font-semibold underline underline-offset-2"
              >
                Dismiss
              </button>
            </div>
          )}

          {isLoading ? (
            <div className="space-y-3" aria-hidden="true">
              <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
              <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-3 w-4/5 animate-pulse rounded bg-slate-100" />
              <div className="mt-6 h-4 w-1/4 animate-pulse rounded bg-slate-200" />
              <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-3 w-3/4 animate-pulse rounded bg-slate-100" />
            </div>
          ) : doc ? (
            /*
             * `body` is raw HTML authored in the backend CMS, so it is injected
             * rather than escaped. It is NOT sanitised here — see the note in
             * src/api/legal.ts. The styling hooks below are applied through the
             * parent, since the markup carries no classes of its own.
             */
            <div
              className="legal-body text-[13px] leading-relaxed text-slate-600"
              dangerouslySetInnerHTML={{ __html: doc.body }}
            />
          ) : visibleError === null ? (
            <p className="text-[13px] text-slate-500">This document is not available yet.</p>
          ) : null}

          <p className="mt-8 border-t border-slate-200 pt-4 text-[12px] text-slate-500">
            Questions about this policy? Visit the{' '}
            <Link to="/help" className="text-accent-600 font-semibold hover:underline">
              Help centre
            </Link>
            .
          </p>
        </article>
      </div>
    </div>
  )
}
