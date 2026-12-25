import { useOnClickOutside } from '@/hooks/useOnClickOutside'
import { cn } from '@/lib/cn'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  DEFAULT_QUICK_REPLIES,
  askAssistant,
  clearChatError,
  loadChatbotMenu,
  openChatbotTopic,
  selectChatBotName,
  selectChatError,
  selectChatMenu,
  selectChatMenuError,
  selectChatMenuStatus,
  selectChatMessages,
  selectChatQuickReplies,
  selectChatStatus,
} from '@/store/supportSlice'
import { useCallback, useEffect, useRef, useState } from 'react'
import { FaCommentDots, FaPaperPlane, FaXmark } from 'react-icons/fa6'

/** Renders the assistant's **bold** markdown and keeps its line breaks. */
function RichText({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/(\*\*[^*]+\*\*)/g)
        .map((part, index) =>
          part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
            <strong key={index}>{part.slice(2, -2)}</strong>
          ) : (
            part
          ),
        )}
    </>
  )
}

/** Screen 19 — the support chatbot, docked bottom-right of the Help centre. */
export function SupportChatbot() {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const closeChat = useCallback(() => setOpen(false), [])
  useOnClickOutside(containerRef, open, closeChat)

  const dispatch = useAppDispatch()
  const messages = useAppSelector(selectChatMessages)
  const quickReplies = useAppSelector(selectChatQuickReplies)
  const status = useAppSelector(selectChatStatus)
  const error = useAppSelector(selectChatError)
  const botName = useAppSelector(selectChatBotName)
  const menu = useAppSelector(selectChatMenu)
  const menuStatus = useAppSelector(selectChatMenuStatus)
  const menuError = useAppSelector(selectChatMenuError)
  const isSending = status === 'loading'

  // The assistant's own suggestions win once it has replied; before that the
  // chips come from the menu endpoint, and only then from the built-in list.
  // A chip with a `type` is a menu topic and is fetched by key, not asked.
  const chips: { label: string; type?: string }[] = quickReplies.length
    ? quickReplies.map((label) => ({ label }))
    : menu.length
      ? menu.map((item) => ({ label: item.title, type: item.type }))
      : menuStatus === 'loading'
        ? []
        : DEFAULT_QUICK_REPLIES.map((label) => ({ label }))

  useEffect(() => {
    if (open && menuStatus === 'idle') {
      void dispatch(loadChatbotMenu())
    }
  }, [dispatch, open, menuStatus])

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [messages, open, isSending, error])

  const send = (text: string) => {
    const question = text.trim()
    if (!question || isSending) return

    void dispatch(askAssistant(question))
    setDraft('')
  }

  const openChip = (chip: { label: string; type?: string }) => {
    if (isSending) return
    if (chip.type) {
      void dispatch(openChatbotTopic({ type: chip.type, title: chip.label }))
      return
    }
    send(chip.label)
  }

  return (
    <div ref={containerRef}>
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
            <p className="text-[13px] font-extrabold">{botName ?? 'Brags assistant'}</p>
            <p className="text-[11px] text-white/70">Answers in seconds · available 24/7</p>
          </header>

          <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3" aria-live="polite">
            {messages.map((message) => (
              <p
                key={message.id}
                className={cn(
                  'max-w-[85%] rounded-2xl px-3.5 py-2 text-[12px] leading-relaxed whitespace-pre-line',
                  message.from === 'bot'
                    ? 'bg-tile text-slate-700'
                    : 'bg-accent-500 ml-auto text-white',
                )}
              >
                <RichText text={message.text} />
              </p>
            ))}

            {isSending && (
              <p className="bg-tile max-w-[85%] rounded-2xl px-3.5 py-2 text-[12px] text-slate-500">
                <span className="sr-only">The assistant is typing</span>
                <span aria-hidden="true" className="animate-pulse">
                  • • •
                </span>
              </p>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
              >
                {error}{' '}
                <button
                  type="button"
                  onClick={() => dispatch(clearChatError())}
                  className="font-bold underline"
                >
                  Dismiss
                </button>
              </p>
            )}

            <div ref={endRef} />
          </div>

          <div className="border-t border-slate-200 px-4 py-2">
            {menuError && (
              <p
                role="alert"
                className="mb-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-[11px] font-medium text-red-700"
              >
                {menuError}{' '}
                <button
                  type="button"
                  onClick={() => void dispatch(loadChatbotMenu())}
                  className="font-bold underline"
                >
                  Retry
                </button>
              </p>
            )}

            <ul className="flex max-h-24 flex-wrap gap-1.5 overflow-y-auto pb-2">
              {menuStatus === 'loading' && chips.length === 0
                ? Array.from({ length: 3 }, (_, index) => (
                    <li key={index} aria-hidden="true">
                      <span className="block h-[26px] w-28 animate-pulse rounded-full bg-slate-100" />
                    </li>
                  ))
                : chips.map((chip) => (
                    <li key={chip.type ?? chip.label}>
                      <button
                        type="button"
                        onClick={() => openChip(chip)}
                        disabled={isSending}
                        className="bg-tile text-navy-800 hover:bg-tile-hover rounded-full px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap transition disabled:opacity-50"
                      >
                        {chip.label}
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
                disabled={isSending}
                className="focus:border-accent-500 h-10 min-w-0 flex-1 rounded-full border border-slate-300 px-4 text-[13px] outline-none disabled:bg-slate-50"
              />
              <button
                type="submit"
                aria-label="Send message"
                disabled={isSending || draft.trim().length === 0}
                className="bg-accent-500 hover:bg-accent-600 grid h-10 w-10 shrink-0 place-items-center rounded-full text-white transition disabled:bg-slate-300"
              >
                <FaPaperPlane className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </form>
          </div>
        </section>
      )}
    </div>
  )
}
