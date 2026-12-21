import { cn } from '@/lib/cn'
import { useEffect, useRef, useState } from 'react'
import { FaCommentDots, FaPaperPlane, FaXmark } from 'react-icons/fa6'

interface Message {
  id: number
  from: 'bot' | 'you'
  text: string
}

const GREETING: Message = {
  id: 0,
  from: 'bot',
  text: 'Hi — I’m the Brags assistant. Ask me about searching, your Basket, Shnoupons or your account. I can hand you to a human if you need one.',
}

const QUICK_REPLIES = [
  'How long do Basket items last?',
  'How do I use a Shnoupon?',
  'I need to speak to someone',
]

/** Canned answers until the support backend is connected. */
const ANSWERS: { match: RegExp; reply: string }[] = [
  {
    match: /basket|60|sixty|expire/i,
    reply: 'Items stay in your Basket for 60 minutes. Each one shows a live countdown, and when it runs out the item moves to your Wishlist automatically.',
  },
  {
    match: /shnoupon|code|offer|discount/i,
    reply: 'Sign in, open the offer and tap Reveal code. Copy it, then apply it at checkout on the business’s own website. The business sets the terms and expiry.',
  },
  {
    match: /human|agent|someone|support|person/i,
    reply: 'No problem — I’ve drafted a support case for you. Head to “My support cases” and our team will reply within one working day.',
  },
  {
    match: /sign in|login|password|magic link/i,
    reply: 'We send a single-use magic link that expires after 10 minutes. You can also use a 6-digit code, an email and password, or Google and Apple.',
  },
  {
    match: /delete|account|data/i,
    reply: 'Account settings → Delete account removes your Brags and Shnoup data. We email you a confirmation link first, and you can cancel before you confirm.',
  },
]

function answerFor(question: string) {
  return (
    ANSWERS.find((entry) => entry.match.test(question))?.reply ??
    'I’m not sure about that one yet. Try the FAQs above, or open a support case and a person will come back to you within one working day.'
  )
}

/** Screen 19 — the support chatbot, docked bottom-right of the Help centre. */
export function SupportChatbot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([GREETING])
  const [draft, setDraft] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [messages, open])

  const send = (text: string) => {
    const question = text.trim()
    if (!question) return

    setMessages((prev) => [
      ...prev,
      { id: prev.length, from: 'you', text: question },
      { id: prev.length + 1, from: 'bot', text: answerFor(question) },
    ])
    setDraft('')
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="bg-accent-500 hover:bg-accent-600 fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-full px-5 py-3 text-[13px] font-bold text-white shadow-lg transition sm:right-6 sm:bottom-6"
      >
        {open ? (
          <FaXmark className="h-4 w-4" aria-hidden="true" />
        ) : (
          <FaCommentDots className="h-4 w-4" aria-hidden="true" />
        )}
        {open ? 'Close' : 'Ask Brags'}
      </button>

      {open && (
        <section
          aria-label="Brags assistant"
          className="fixed right-4 bottom-20 z-40 flex max-h-[70vh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:right-6 sm:bottom-24"
        >
          <header className="bg-navy-800 px-4 py-3 text-white">
            <p className="text-[13px] font-extrabold">Brags assistant</p>
            <p className="text-[11px] text-white/70">Answers in seconds · available 24/7</p>
          </header>

          <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3">
            {messages.map((message) => (
              <p
                key={message.id}
                className={cn(
                  'max-w-[85%] rounded-2xl px-3.5 py-2 text-[12px] leading-relaxed',
                  message.from === 'bot'
                    ? 'bg-tile text-slate-700'
                    : 'bg-accent-500 ml-auto text-white',
                )}
              >
                {message.text}
              </p>
            ))}
            <div ref={endRef} />
          </div>

          <div className="border-t border-slate-200 px-4 py-2">
            <ul className="no-scrollbar flex gap-1.5 overflow-x-auto pb-2">
              {QUICK_REPLIES.map((reply) => (
                <li key={reply}>
                  <button
                    type="button"
                    onClick={() => send(reply)}
                    className="bg-tile text-navy-800 hover:bg-tile-hover rounded-full px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap transition"
                  >
                    {reply}
                  </button>
                </li>
              ))}
            </ul>

            <form
              onSubmit={(event) => {
                event.preventDefault()
                send(draft)
              }}
              className="flex items-center gap-2"
            >
              <label htmlFor="chatbot-input" className="sr-only">
                Message the Brags assistant
              </label>
              <input
                id="chatbot-input"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Type your question…"
                className="focus:border-accent-500 h-10 min-w-0 flex-1 rounded-full border border-slate-300 px-4 text-[13px] outline-none"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="bg-accent-500 hover:bg-accent-600 grid h-10 w-10 shrink-0 place-items-center rounded-full text-white transition"
              >
                <FaPaperPlane className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </form>
          </div>
        </section>
      )}
    </>
  )
}
