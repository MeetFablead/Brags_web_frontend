import bragsLogo from '@/assets/brags-logo.png'
import { cn } from '@/lib/cn'
import { useAppSelector } from '@/store'
import { selectSiteConfig } from '@/store/cmsSlice'
import { Check, Copy, ExternalLink, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface ShnouponAlertDialogProps {
  open: boolean
  onClose: () => void
  /** The code on the ticket, e.g. `SUMMER10`. */
  code: string
  /** The headline figure, e.g. `10% OFF`. */
  discount: string
  /** One line describing the offer, shown under the figure. */
  summary?: string
  /** Where both buttons send the consumer. */
  websiteUrl: string
}

/**
 * Shown instead of navigating when a web card carrying a Shnoupon is opened.
 *
 * The code is useless once the consumer has left for the external site — there
 * is no checkout here to apply it at — so the journey stops once to hand it
 * over. Both buttons end at the same place; the difference is only whether the
 * code is copied on the way, so neither is a dead end.
 */
export function ShnouponAlertDialog({
  open,
  onClose,
  code,
  discount,
  summary,
  websiteUrl,
}: ShnouponAlertDialogProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const [copied, setCopied] = useState(false)
  const siteConfig = useAppSelector(selectSiteConfig)

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', onKeyDown)
    panelRef.current?.focus()
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  // The tick is a transient confirmation, not state worth keeping: it resets
  // whenever the dialog is reopened.
  useEffect(() => {
    if (!open) setCopied(false)
  }, [open])

  if (!open) return null

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
    } catch {
      // Clipboard access is refused on insecure origins and by some mobile
      // browsers. The code is on screen either way, so this is not worth an
      // error state — the consumer can select it.
      setCopied(false)
    }
  }

  const openWebsite = () => {
    window.open(websiteUrl, '_blank', 'noopener,noreferrer')
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Shnoupon available"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-[24px] bg-white p-6 shadow-2xl outline-none sm:rounded-[24px]"
      >
        {/* Centred logo with the close control pulled out to the corner, so the
            logo stays optically centred rather than sitting left of centre. */}
        <div className="relative flex items-center justify-center">
          <img src={siteConfig?.logo_url || bragsLogo} alt="Brags" className="h-5 w-auto" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute -top-1 -right-1 grid h-8 w-8 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <h2 className="text-navy-800 mt-5 text-center text-[17px] leading-snug font-extrabold">
          Shnoupon available on this item! Would you like to use it?
        </h2>
        <p className="mt-2 text-center text-[13px] text-slate-500">
          Copy the code below and apply it at checkout on the website.
        </p>

        {/* The ticket */}
        <div className="bg-shnoupon-soft mt-5 rounded-2xl p-4 text-center">
          <span className="bg-shnoupon inline-block rounded-full px-3 py-1 text-[10px] font-extrabold tracking-[0.08em] text-white uppercase">
            Shnoupon
          </span>
          <p className="text-shnoupon-ink mt-2.5 text-[26px] leading-none font-extrabold">
            {discount}
          </p>
          {summary && <p className="mt-2 text-[12px] text-slate-600">{summary}</p>}

          <div className="mt-4 flex items-center gap-2 rounded-full bg-white p-1 pl-4">
            <span className="text-navy-800 min-w-0 flex-1 truncate text-left text-[15px] font-extrabold tracking-[0.08em]">
              {code}
            </span>
            <button
              type="button"
              onClick={copyCode}
              aria-live="polite"
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-bold text-white transition',
                copied ? 'bg-success' : 'bg-shnoupon hover:bg-shnoupon-ink',
              )}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={async () => {
            await copyCode()
            openWebsite()
          }}
          className="bg-navy-800 hover:bg-navy-900 mt-5 flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-[14px] font-bold text-white transition"
        >
          Use Shnoupon &amp; Open Website
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={openWebsite}
          className="mt-3 w-full text-center text-[13px] font-semibold text-slate-500 transition hover:text-slate-800"
        >
          No thanks, open website
        </button>
      </div>
    </div>
  )
}
