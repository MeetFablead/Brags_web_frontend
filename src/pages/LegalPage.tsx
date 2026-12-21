import { PageHeader } from '@/components/layout/PageHeader'
import { legalDocuments } from '@/data/legalContent'
import { cn } from '@/lib/cn'
import { Link, Navigate, useLocation } from 'react-router-dom'

const ORDER = ['privacy', 'terms', 'cookies'] as const

/** Screen 20 — Legal / Privacy / Terms, one route per document. */
export function LegalPage() {
  const slug = useLocation().pathname.replace('/', '')
  const document = legalDocuments[slug]

  if (!document) return <Navigate to="/privacy" replace />

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title={document.title}
        subtitle={`${document.summary} · Last updated ${document.updated}`}
        crumbs={[{ label: 'Legal' }, { label: document.title }]}
      />

      <div className="grid gap-6 lg:grid-cols-4">
        <nav aria-label="Legal documents" className="lg:order-2">
          <ul className="no-scrollbar flex gap-2 overflow-x-auto lg:sticky lg:top-4 lg:flex-col lg:gap-1.5">
            {ORDER.map((key) => {
              const item = legalDocuments[key]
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
                    {item.title}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <article className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7 lg:order-1 lg:col-span-3">
          {document.sections.map((section) => (
            <section key={section.heading} className="mt-6 first:mt-0">
              <h2 className="text-navy-800 text-[15px] font-extrabold">{section.heading}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph} className="mt-2 text-[13px] leading-relaxed text-slate-600">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}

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
