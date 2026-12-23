import type { ListingDetail } from '@/types/catalogue'
import { Send, Sparkles } from 'lucide-react'
import { useState } from 'react'

const SUGGESTED_QUESTIONS = [
  'What is included with this?',
  'How do I buy or book this?',
  'Tell me about the business',
]

function answerQuestion(question: string, listing: ListingDetail): string {
  const q = question.toLowerCase()
  if (q.includes('buy') || q.includes('book') || q.includes('order') || q.includes('how')) {
    return `You can save "${listing.title}" to your Basket or Wishlist, then click through to ${listing.businessName}'s own website to complete your purchase or booking.`
  }
  if (q.includes('business') || q.includes('who') || q.includes('seller')) {
    return `"${listing.title}" is offered by ${listing.businessName}. You can visit their profile page to see all their listings and contact options.`
  }
  if (q.includes('price') || q.includes('cost') || q.includes('discount') || q.includes('offer')) {
    return listing.shnoupon
      ? `There is an active Shnoupon (${listing.shnoupon.discount}): ${listing.shnoupon.summary}`
      : `Pricing is set directly by ${listing.businessName}. Check the listing details above for the latest price.`
  }
  return `${listing.description} Offered by ${listing.businessName}.`
}

/** Amazon Rufus-style AI Q&A widget ("Ask Wyn") on individual listing pages. */
export function AskWynListingWidget({ listing }: { listing: ListingDetail }) {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState<string | null>(null)

  const handleAsk = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    setQuestion(trimmed)
    setAnswer(answerQuestion(trimmed, listing))
  }

  return (
    <div className="bg-tile mt-5 rounded-xl border border-slate-200 p-4">
      <div className="flex items-center gap-2">
        <span className="bg-navy-800 text-accent-400 grid h-7 w-7 place-items-center rounded-lg">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-navy-800 text-[13px] font-extrabold">Ask Wyn</h3>
          <p className="text-[11px] text-slate-500">
            Ask anything about this listing or {listing.businessName}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => handleAsk(q)}
            className="hover:border-accent-400 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-700 transition"
          >
            {q}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          handleAsk(question)
        }}
        className="mt-3 flex items-center gap-2"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask Wyn a question..."
          className="focus:border-accent-500 h-9 flex-1 rounded-full border border-slate-300 bg-white px-3.5 text-[12px] text-slate-800 outline-none placeholder:text-slate-400"
        />
        <button
          type="submit"
          aria-label="Ask Wyn"
          className="bg-navy-800 hover:bg-navy-900 grid h-9 w-9 shrink-0 place-items-center rounded-full text-white transition"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </form>

      {answer && (
        <div className="mt-3 rounded-lg bg-white p-3 text-[12px] leading-relaxed text-slate-700">
          <span className="text-navy-800 font-bold">Wyn: </span>
          {answer}
        </div>
      )}
    </div>
  )
}
