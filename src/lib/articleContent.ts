/**
 * Turns a Daily Brag article's body into the blocks the editorial layout
 * draws: a pull quote, prose, numbered tips and a closing callout.
 *
 * Nothing here is hard-coded per article. The backend CMS authors a post as
 * either `paragraphs` (plain strings) or `content` (HTML), so both shapes are
 * read and mapped onto the same block list. An article that is only prose
 * simply yields paragraphs, and the layout stays correct.
 *
 * Only text is carried across, never markup: the rendered blocks print
 * `textContent`, so an authored post can never inject HTML into the page.
 */

export type ArticleBlock =
  | { kind: 'quote'; text: string }
  | { kind: 'heading'; text: string }
  | { kind: 'paragraph'; text: string }
  | { kind: 'step'; title: string; text: string }
  | { kind: 'conclusion'; title: string; text: string }

/** A closing block: "Conclusion", "In summary", "Final thoughts", … */
const CONCLUSION_RE = /^\s*(conclusion|in\s+summary|summary|final\s+thoughts?|wrapping\s+up)\b/i

/** "01." / "3)" / "5 -" at the start of a tip, which the chip replaces. */
const LEADING_NUMBER_RE = /^\s*\(?(\d{1,2})\s*[.)\]:-]\s*/

/** "Title: body", "Title — body" — the split the designed tip row needs. */
const TITLE_SPLIT_RE = /^(.{3,70}?)\s*[:–—-]\s+([\s\S]+)$/

function clean(text: string | null | undefined): string {
  return (text ?? '').replace(/\s+/g, ' ').trim()
}

/** Splits "Stay Hydrated: Drink enough water." into its two halves. */
function splitTitle(text: string): { title: string; text: string } {
  const match = TITLE_SPLIT_RE.exec(text)
  if (match) return { title: clean(match[1]), text: clean(match[2]) }

  /*
   * No separator: the first sentence becomes the title when it is short
   * enough to read as one, otherwise the row is left untitled.
   */
  const sentence = /^([^.!?]{3,60})[.!?]\s+([\s\S]+)$/.exec(text)
  if (sentence) return { title: clean(sentence[1]), text: clean(sentence[2]) }
  return { title: '', text: clean(text) }
}

function pushStep(blocks: ArticleBlock[], rawTitle: string, rawText: string) {
  const title = clean(rawTitle).replace(LEADING_NUMBER_RE, '')
  const text = clean(rawText)
  if (!title && !text) return
  blocks.push({ kind: 'step', title, text })
}

/** Plain-string bodies: each entry is a paragraph, a numbered tip or the close. */
function fromParagraphs(paragraphs: string[]): ArticleBlock[] {
  const blocks: ArticleBlock[] = []

  for (const raw of paragraphs) {
    const text = clean(raw)
    if (!text) continue

    if (CONCLUSION_RE.test(text)) {
      const split = splitTitle(text)
      blocks.push({
        kind: 'conclusion',
        title: split.title || 'Conclusion',
        text: split.text || text,
      })
      continue
    }

    if (LEADING_NUMBER_RE.test(text)) {
      const body = text.replace(LEADING_NUMBER_RE, '')
      const split = splitTitle(body)
      pushStep(blocks, split.title, split.text)
      continue
    }

    blocks.push({ kind: 'paragraph', text })
  }

  return blocks
}

/**
 * HTML bodies. Headings followed by prose become tips, list items in an
 * ordered list become tips, and a heading that reads as a conclusion closes
 * the article. Anything else stays prose.
 */
function fromHtml(html: string): ArticleBlock[] {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const blocks: ArticleBlock[] = []
  const nodes = Array.from(doc.body.children)

  for (let index = 0; index < nodes.length; index += 1) {
    const node = nodes[index]
    const tag = node.tagName.toLowerCase()
    const text = clean(node.textContent)

    if (tag === 'blockquote') {
      if (text) blocks.push({ kind: 'quote', text })
      continue
    }

    if (tag === 'ol' || tag === 'ul') {
      for (const item of Array.from(node.children)) {
        const strong = item.querySelector('strong, b')
        const whole = clean(item.textContent)
        if (!whole) continue

        if (strong) {
          const title = clean(strong.textContent)
          pushStep(blocks, title, clean(whole.slice(title.length).replace(/^[\s:–—-]+/, '')))
        } else {
          const split = splitTitle(whole.replace(LEADING_NUMBER_RE, ''))
          pushStep(blocks, split.title, split.text)
        }
      }
      continue
    }

    if (/^h[1-6]$/.test(tag)) {
      if (!text) continue
      // The paragraph under a heading is its body, so the pair is one row.
      const next = nodes[index + 1]
      const body = next && next.tagName.toLowerCase() === 'p' ? clean(next.textContent) : ''

      if (CONCLUSION_RE.test(text)) {
        blocks.push({ kind: 'conclusion', title: text, text: body })
        if (body) index += 1
        continue
      }

      if (body) {
        pushStep(blocks, text, body)
        index += 1
      } else {
        blocks.push({ kind: 'heading', text })
      }
      continue
    }

    if (!text) continue

    if (CONCLUSION_RE.test(text)) {
      const split = splitTitle(text)
      blocks.push({
        kind: 'conclusion',
        title: split.title || 'Conclusion',
        text: split.text || text,
      })
      continue
    }

    if (LEADING_NUMBER_RE.test(text)) {
      const split = splitTitle(text.replace(LEADING_NUMBER_RE, ''))
      pushStep(blocks, split.title, split.text)
      continue
    }

    blocks.push({ kind: 'paragraph', text })
  }

  return blocks
}

export function parseArticleBlocks(article: {
  paragraphs?: string[]
  content?: string
}): ArticleBlock[] {
  if (article.paragraphs?.length) return fromParagraphs(article.paragraphs)
  if (article.content?.trim()) return fromHtml(article.content)
  return []
}
