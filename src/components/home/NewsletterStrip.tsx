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

export function NewsletterStrip() {
  const [email, setEmail] = useState('')
  const dispatch = useAppDispatch()
  const homepage = useAppSelector(selectHomepageContent)
  const status = useAppSelector(selectNewsletterStatus)
  const error = useAppSelector(selectNewsletterError)
  const isLoading = status === 'loading'
  const isSubscribed = status === 'succeeded'

  const copy = homepage?.sections?.newsletter_strip ?? homepage?.newsletter
  if (homepage?.sections?.newsletter_strip?.visible === false) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = email.trim()
    if (!trimmed || isLoading) return
    const result = await dispatch(subscribeNewsletter(trimmed))
    if (subscribeNewsletter.fulfilled.match(result)) {
      setEmail('')
    }
  }

  return (
    <section className="bg-navy-800 overflow-hidden rounded-xl">
      <div className="flex flex-col items-center gap-5 px-6 py-7 text-center lg:flex-row lg:gap-8 lg:text-left">
        <span className="bg-accent-500 grid h-12 w-12 shrink-0 place-items-center rounded-xl text-white">
          <FaEnvelope className="h-5 w-5" aria-hidden="true" />
        </span>

        <div className="flex-1">
          <h2 className="text-lg font-extrabold text-white">
            {copy?.title ?? 'Never miss an offer'}
          </h2>
          <p className="mt-1 text-[12px] text-white/75">
            {copy?.subtitle ??
              'Get the latest Shnoupons and new local businesses straight to your inbox.'}
          </p>
          {error && (
            <p role="alert" className="mt-1.5 text-[12px] font-medium text-red-300">
              {error}
            </p>
          )}
          {isSubscribed && (
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-emerald-300">
              <FaCheck className="h-3 w-3" aria-hidden="true" />
              Subscribed! Watch your inbox for the latest offers.
            </p>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex w-full max-w-sm items-center gap-2 lg:w-auto"
        >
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
            placeholder={copy?.placeholder ?? 'Enter your email'}
            className="h-10 min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-4 text-[13px] text-white outline-none placeholder:text-white/50 focus:border-white/50 lg:w-64"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="bg-accent-500 hover:bg-accent-600 inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-5 text-[13px] font-bold text-white transition disabled:opacity-60"
          >
            {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
            {isLoading
              ? 'Subscribing...'
              : ((copy as { button_label?: string } | undefined)?.button_label ??
                copy?.cta_label ??
                'Subscribe')}
          </button>
        </form>
      </div>
    </section>
  )
}
