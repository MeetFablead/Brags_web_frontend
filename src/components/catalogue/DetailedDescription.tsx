import { cn } from '@/lib/cn'
import { useMemo, useState } from 'react'

/** Lines a business starts with a bullet marker become list items. */
const BULLET = /^\s*[-*•]\s+/

/** A short line ending in a colon, or wrapped in **, reads as a heading. */
const HEADING = /^\s*\*\*(.+)\*\*\s*$/

type Block =
  | { kind: 'heading'; text: string }
  | { kind: 'paragraph'; text: string }
  | { kind: 'list'; items: string[] }

/**
 * Parses the business's plain-text detail copy into blocks.
 *
 * The Business Centre collects this in a plain textarea, so it is text and not
 * markup: it is never injected as HTML. Blank lines separate paragraphs,
 * `-`/`*`/`•` lines group into a list, and a `**bold**` line reads as a
 * heading — enough to honour "paragraphs, headings and bullet points" without
 * giving a third party a way to put markup on the page.
 */
function parseBlocks(text: string): Block[] {
  const blocks: Block[] = []
  let list: string[] = []

  const flushList = () => {
    if (list.length > 0) {
      blocks.push({ kind: 'list', items: list })
      list = []
    }
  }

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()

    if (!line) {
      flushList()
      continue
    }

    if (BULLET.test(line)) {
      list.push(line.replace(BULLET, '').trim())
      continue
    }

    flushList()

    const heading = HEADING.exec(line)
    if (heading) {
      blocks.push({ kind: 'heading', text: heading[1].trim() })
      continue
    }

    const previous = blocks[blocks.length - 1]
    if (previous?.kind === 'paragraph') {
      // A wrapped line continues the paragraph above it.
      previous.text = `${previous.text} ${line}`
    } else {
      blocks.push({ kind: 'paragraph', text: line })
    }
  }

  flushList()
  return blocks
}

/** Blocks shown before the section collapses behind "Read more". */
const COLLAPSED_BLOCKS = 3

export interface DetailedDescriptionProps {
  text: string
  /** False where the surrounding section already carries its own heading. */
  showHeading?: boolean
}

/**
 * The business's optional long-form `detailed_description` (brief item 32) on
 * the Brags detail pages. It renders below the short `description`, which the
 * cards and Shnoup keep, rather than in place of it.
 */
export function DetailedDescription({ text, showHeading = true }: DetailedDescriptionProps) {
  const blocks = useMemo(() => parseBlocks(text), [text])
  const [expanded, setExpanded] = useState(false)

  if (blocks.length === 0) return null

  const isLong = blocks.length > COLLAPSED_BLOCKS
  const visible = expanded || !isLong ? blocks : blocks.slice(0, COLLAPSED_BLOCKS)

  return (
    <section className={showHeading ? 'mt-4 border-t border-slate-200 pt-4' : 'mt-3.5'}>
      {showHeading && (
        <h2 className="text-navy-800 text-[13px] font-extrabold tracking-wide uppercase">
          Product details
        </h2>
      )}

      <div
        className={cn(
          'space-y-2.5 text-[13px] leading-relaxed text-slate-600',
          showHeading && 'mt-2.5',
        )}
      >
        {visible.map((block, index) => {
          if (block.kind === 'heading') {
            return (
              <h3 key={index} className="text-[13px] font-bold text-slate-900">
                {block.text}
              </h3>
            )
          }

          if (block.kind === 'list') {
            return (
              <ul key={index} className="list-disc space-y-1 pl-5">
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex}>{item}</li>
                ))}
              </ul>
            )
          }

          return <p key={index}>{block.text}</p>
        })}
      </div>

      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="text-accent-600 mt-2.5 text-[12px] font-bold hover:underline"
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
    </section>
  )
}
