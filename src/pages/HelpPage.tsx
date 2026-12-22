import { PageHeader } from '@/components/layout/PageHeader'
import { SupportChatbot } from '@/components/support/SupportChatbot'
import { cn } from '@/lib/cn'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FaCheck, FaChevronRight, FaCircleQuestion, FaHeadset, FaPlus } from 'react-icons/fa6'

const FAQS = [
  {
    q: 'Does Brags sell products directly?',
    a: 'No. Brags is a discovery platform. Every purchase, booking and enquiry is completed on the business’s own website.',
  },
  {
    q: 'Do I need an account to browse?',
    a: 'No. You can search, browse listings, view business profiles and visit external websites as a guest. An account is only needed to reveal Shnoupon codes and save items.',
  },
  {
    q: 'How long do items stay in my Basket?',
    a: 'Sixty minutes. Each item shows a live countdown, and when it runs out the item moves to your Wishlist automatically so nothing is lost.',
  },
  {
    q: 'What is the difference between AI Search and Classic Search?',
    a: 'AI Search is the default: describe what you want in plain language and we interpret it, including up to three results found on the open web. Classic Search matches your words against registered listings only.',
  },
  {
    q: 'How do I use a Shnoupon?',
    a: 'Sign in, reveal the code on the offer or listing, copy it, then apply it at checkout on the business’s own website. The business sets the terms and the expiry.',
  },
  {
    q: 'How do I list my business?',
    a: 'One annual membership covers both Brags and Shnoup. Register, add your business details, choose categories, pay, and publish your first listing.',
  },
  {
    q: 'How do I report a listing?',
    a: 'Every listing and business profile has a report action. Reported content is reviewed by our moderation team.',
  },
]

interface SupportCase {
  id: string
  subject: string
  status: 'Open' | 'Awaiting you' | 'Resolved'
  updated: string
}

const CASES: SupportCase[] = [
  { id: 'BR-10421', subject: 'Shnoupon code was rejected at checkout', status: 'Open', updated: '2 hours ago' },
  { id: 'BR-10388', subject: 'Business listing shows the wrong opening hours', status: 'Awaiting you', updated: 'Yesterday' },
  { id: 'BR-10290', subject: 'Could not sign in with my magic link', status: 'Resolved', updated: '12 December' },
]

const STATUS_STYLE: Record<SupportCase['status'], string> = {
  Open: 'bg-[#cfe6f7] text-navy-800',
  'Awaiting you': 'bg-[#fdefc8] text-[#7a5a00]',
  Resolved: 'bg-[#d6f2de] text-[#1f6b36]',
}

/** Screen 19 — Help, FAQs & Support / Chatbot. */
export function HelpPage() {
  const [tab, setTab] = useState<'faqs' | 'cases'>('faqs')

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="Help centre"
        subtitle="Answers, support cases and the Brags assistant"
        crumbs={[{ label: 'Help' }]}
      />

      <div role="tablist" aria-label="Help sections" className="mb-4 flex gap-1 border-b border-slate-200">
        {(
          [
            { id: 'faqs', label: 'FAQs', icon: FaCircleQuestion },
            { id: 'cases', label: 'My support cases', icon: FaHeadset },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={tab === item.id}
            tabIndex={tab === item.id ? 0 : -1}
            onClick={() => setTab(item.id)}
            className={cn(
              '-mb-px flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-[13px] font-bold transition',
              tab === item.id
                ? 'border-accent-500 text-navy-800'
                : 'border-transparent text-slate-500 hover:text-slate-700',
            )}
          >
            <item.icon className="h-3 w-3" aria-hidden="true" />
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {tab === 'faqs' &&
            FAQS.map(({ q, a }) => (
              <details
                key={q}
                className="group rounded-xl border border-slate-200 bg-white p-4 open:shadow-sm"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[14px] font-bold text-slate-900 marker:hidden">
                  {q}
                  <FaPlus
                    className="h-3 w-3 shrink-0 text-slate-400 transition-transform group-open:rotate-45"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-600">{a}</p>
              </details>
            ))}

          {tab === 'cases' && (
            <>
              <ul className="space-y-3">
                {CASES.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold text-slate-400">{item.id}</p>
                      <h2 className="text-[14px] font-bold text-slate-900">{item.subject}</h2>
                      <p className="mt-0.5 text-[11px] text-slate-500">Updated {item.updated}</p>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 rounded-full px-3 py-1 text-[11px] font-bold',
                        STATUS_STYLE[item.status],
                      )}
                    >
                      {item.status === 'Resolved' && (
                        <FaCheck className="mr-1 inline h-2.5 w-2.5" aria-hidden="true" />
                      )}
                      {item.status}
                    </span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                className="hover:border-accent-400 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 py-3.5 text-[13px] font-semibold text-slate-700 transition"
              >
                <FaPlus className="h-3 w-3" aria-hidden="true" />
                Open a new support case
              </button>
            </>
          )}
        </div>

        <aside className="space-y-4">
          <div className="bg-tile h-fit rounded-xl p-5">
            <h2 className="text-navy-800 text-[14px] font-extrabold">Still need help?</h2>
            <p className="mt-1 text-[12px] text-slate-600">
              Ask the Brags assistant below, or open a support case and our team will reply within
              one working day.
            </p>
            <Link
              to="/account"
              className="bg-accent-500 hover:bg-accent-600 mt-3 inline-block rounded-full px-5 py-2.5 text-[13px] font-bold text-white transition"
            >
              Go to your account
            </Link>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-[14px] font-bold text-slate-900">Legal</h2>
            <ul className="mt-2 divide-y divide-slate-100">
              {[
                { label: 'Privacy Policy', to: '/privacy' },
                { label: 'Terms of Service', to: '/terms' },
                { label: 'Cookie Policy', to: '/cookies' },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="hover:text-accent-600 -mx-2 flex items-center justify-between rounded-lg px-2 py-2.5 text-[12px] font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    <span>{item.label}</span>
                    <FaChevronRight className="h-2.5 w-2.5 text-slate-400" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      <SupportChatbot />
    </div>
  )
}
