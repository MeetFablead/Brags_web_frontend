import { useAppDispatch, useAppSelector } from '@/store'
import {
  clearNewsletterState,
  selectHomepageContent,
  selectNewsletterError,
  selectNewsletterStatus,
  subscribeNewsletter,
} from '@/store/cmsSlice'
import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { FaCheck, FaEnvelope } from 'react-icons/fa6'

const DEFAULT_TITLE = 'Never miss a great find.'
const DEFAULT_SUBTITLE =
  'Get the latest discoveries, exclusive SHNOUPONs, BragDrop finds and news straight to your inbox.'

export function NewsletterStrip() {
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(true)
  const dispatch = useAppDispatch()
  const homepage = useAppSelector(selectHomepageContent)
  const status = useAppSelector(selectNewsletterStatus)
  const error = useAppSelector(selectNewsletterError)
  const isLoading = status === 'loading'
  const isSubscribed = status === 'succeeded'

  const copy = homepage?.sections?.newsletter_strip ?? homepage?.newsletter
  if (homepage?.sections?.newsletter_strip?.visible === false) return null

  const rawTitle = copy?.title?.trim()
  const title =
    !rawTitle || /^never miss an offer/i.test(rawTitle) ? DEFAULT_TITLE : rawTitle
  const subtitle = copy?.subtitle?.trim() || DEFAULT_SUBTITLE
  const unsubscribeNote = copy?.unsubscribe_note?.trim() || 'Unsubscribe at any time.'
  const consentText =
    copy?.consent_text?.trim() || 'I agree to receive marketing emails from Brags.'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = email.trim()
    if (!trimmed || !consent || isLoading) return
    const result = await dispatch(subscribeNewsletter(trimmed))
    if (subscribeNewsletter.fulfilled.match(result)) {
      setEmail('')
    }
  }

  return (
    <section className="bg-navy-800 overflow-hidden rounded-xl">
      <div className="flex flex-col items-center gap-5 px-6 py-7 text-center lg:flex-row lg:gap-8 lg:text-left">
        {copy?.image_url ? (
          <img
            src={copy.image_url}
            alt={copy.image_alt ?? 'Newsletter'}
            className="h-12 w-12 shrink-0 rounded-xl object-cover"
          />
        ) : (
          <span className="bg-accent-500 grid h-12 w-12 shrink-0 place-items-center rounded-xl text-white">
            <FaEnvelope className="h-5 w-5" aria-hidden="true" />
          </span>
        )}

        <div className="flex-1">
          <h2 className="text-lg font-extrabold text-white">{title}</h2>
          <p className="mt-1 text-[12px] text-white/75">{subtitle}</p>
          {error && (
            <p role="alert" className="mt-1.5 text-[12px] font-medium text-red-300">
              {error}
            </p>
          )}
          {isSubscribed && (
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-emerald-300">
              <FaCheck className="h-3 w-3" aria-hidden="true" />
              Subscribed! Watch your inbox for the latest finds.
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="w-full max-w-md lg:w-auto lg:max-w-none">
          <div className="flex items-center gap-2.5">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (status !== 'idle') dispatch(clearNewsletterState())
              }}
              placeholder={copy?.placeholder ?? 'Enter your email address'}
              className="h-10 min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-4 text-[13px] text-white outline-none placeholder:text-white/50 focus:border-white/50 lg:w-64"
            />
            <button
              type="submit"
              disabled={isLoading || !consent}
              className="bg-accent-500 hover:bg-accent-600 inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-5 text-[13px] font-bold text-white transition disabled:opacity-60"
            >
              {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              {isLoading
                ? 'Subscribing...'
                : ((copy as { button_label?: string } | undefined)?.button_label ??
                  copy?.cta_label ??
                  'Subscribe')}
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-white/65 lg:justify-between">
            <label className="inline-flex cursor-pointer items-center gap-1.5">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                required
                className="accent-accent-500 h-3 w-3 rounded"
              />
              <span>{consentText}</span>
            </label>
            <span className="text-white/55">{unsubscribeNote}</span>
          </div>
        </form>
      </div>
    </section>
  )
}
