import { useState } from 'react'
import { FaEnvelope } from 'react-icons/fa6'

export function NewsletterStrip() {
  const [email, setEmail] = useState('')

  return (
    <section className="bg-navy-800 overflow-hidden rounded-xl">
      <div className="flex flex-col items-center gap-5 px-6 py-7 text-center lg:flex-row lg:gap-8 lg:text-left">
        <span className="bg-accent-500 grid h-12 w-12 shrink-0 place-items-center rounded-xl text-white">
          <FaEnvelope className="h-5 w-5" aria-hidden="true" />
        </span>

        <div className="flex-1">
          <h2 className="text-lg font-extrabold text-white">Never miss an offer</h2>
          <p className="mt-1 text-[12px] text-white/75">
            Get the latest Shnoupons and new local businesses straight to your inbox.
          </p>
        </div>

        <form
          onSubmit={(e) => e.preventDefault()}
          className="flex w-full max-w-sm items-center gap-2 lg:w-auto"
        >
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="h-10 min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-4 text-[13px] text-white outline-none placeholder:text-white/50 focus:border-white/50 lg:w-64"
          />
          <button
            type="submit"
            className="bg-accent-500 hover:bg-accent-600 h-10 shrink-0 rounded-full px-5 text-[13px] font-bold text-white transition"
          >
            Subscribe
          </button>
        </form>
      </div>
    </section>
  )
}
