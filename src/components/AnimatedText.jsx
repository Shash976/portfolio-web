import { useRef, useEffect } from 'react'
import { useWritingMode } from '../hooks/useWritingMode'

// ─── helpers ────────────────────────────────────────────────────────────────

/** Estimate visible text length of a React node for timing purposes. */
function getTextLength(node) {
  if (node == null || node === false || node === true) return 0
  if (typeof node === 'number') return String(node).length
  if (typeof node === 'string') return node.length
  if (Array.isArray(node)) return node.reduce((s, c) => s + getTextLength(c), 0)
  if (node && typeof node === 'object' && 'props' in node) {
    return getTextLength(node.props.children)
  }
  return 0
}

/**
 * Split React children into a flat list of word / space / element units.
 * Each unit gets a `cumChars` value (sum of chars before it) so JS can
 * calculate per-word animation delay from char-count alone.
 */
function buildUnits(children) {
  const units = []

  const processNode = (node) => {
    if (node == null || node === false || node === true) return

    if (typeof node === 'number') node = String(node)

    if (typeof node === 'string') {
      // Split on whitespace boundaries but keep the whitespace tokens
      const tokens = node.split(/(\s+)/)
      for (const token of tokens) {
        if (!token) continue
        if (/^\s+$/.test(token)) {
          units.push({ kind: 'space', content: token })
        } else {
          units.push({ kind: 'word', content: token, chars: token.length })
        }
      }
      return
    }

    if (Array.isArray(node)) {
      node.forEach(processNode)
      return
    }

    // React element — treat as one atomic word unit
    if (node && typeof node === 'object' && 'type' in node) {
      const chars = Math.max(getTextLength(node.props?.children), 1)
      units.push({ kind: 'element', content: node, chars })
    }
  }

  processNode(children)

  // Annotate each unit with cumulative char count (spaces don't advance the counter)
  let cumChars = 0
  return units.map(u => {
    const result = { ...u, cumChars }
    if (u.kind !== 'space') cumChars += u.chars ?? 0
    return result
  })
}

// ─── component ──────────────────────────────────────────────────────────────

/**
 * AnimatedText
 *
 * Renders children as a sequence of individually-timed word spans.
 * In handwriting mode, each word fades in on scroll-reveal at a delay
 * proportional to its position in the text (natural writing rhythm).
 * In readable mode all words are immediately visible.
 *
 * Props:
 *   as        — HTML tag to render (default: 'span')
 *   charMs    — milliseconds per character for delay calculation (default 40)
 *               Use ~5-8 for long paragraphs, ~35-50 for short headings.
 *   delay     — base delay in ms before the first word appears (default 0)
 *   className — extra class names applied to the container tag
 */
export default function AnimatedText({
  children,
  as: Tag = 'span',
  charMs = 40,
  delay = 0,
  className = '',
  ...rest
}) {
  const { isHandwriting } = useWritingMode()
  const containerRef = useRef(null)
  const timersRef   = useRef([])
  const hasAnimated = useRef(false)
  const observerRef = useRef(null)

  useEffect(() => {
    // Clean up previous timers and observer whenever mode or props change
    timersRef.current.forEach(clearTimeout)
    timersRef.current = []
    observerRef.current?.disconnect()
    observerRef.current = null

    // Readable mode or already animated: nothing to do
    if (!isHandwriting || hasAnimated.current) return

    const el = containerRef.current
    if (!el) return

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const animate = () => {
      if (hasAnimated.current) return
      hasAnimated.current = true

      const wordSpans = el.querySelectorAll('[data-aword]')

      if (prefersReduced) {
        wordSpans.forEach(span => span.classList.add('atext-written'))
        return
      }

      wordSpans.forEach(span => {
        const cumChars  = parseInt(span.dataset.cumchars ?? '0', 10)
        const startMs   = delay + cumChars * charMs
        const writingMs = Math.max(charMs * (span.textContent?.length ?? 1), 80)

        const t1 = setTimeout(() => {
          span.classList.add('atext-writing')
        }, startMs)

        const t2 = setTimeout(() => {
          span.classList.remove('atext-writing')
          span.classList.add('atext-written')
        }, startMs + writingMs)

        timersRef.current.push(t1, t2)
      })
    }

    // Words start at opacity 0 and only JS reveals them, so if the observer
    // never delivers, the copy is invisible. Text is never allowed to depend on
    // an animation firing.
    if (typeof IntersectionObserver === 'undefined') {
      animate()
      return
    }

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) {
          animate()
          observer.disconnect()
          observerRef.current = null
        }
      },
      { threshold: 0.1 }
    )
    observer.observe(el)
    observerRef.current = observer

    const fallback = setTimeout(() => { observer.disconnect(); animate() }, 4000)

    return () => {
      observer.disconnect()
      clearTimeout(fallback)
      timersRef.current.forEach(clearTimeout)
      timersRef.current = []
    }
  }, [isHandwriting, delay, charMs])

  const units = buildUnits(children)

  return (
    // atext-container must not set `display` in CSS -- see the note in site.css.
    <Tag ref={containerRef} className={`atext-container${className ? ` ${className}` : ''}`} {...rest}>
      {units.map((unit, i) => {
        // Emitted as a bare text node, not a span. Wrapping the gaps in
        // aria-hidden elements left the word spans with nothing between them,
        // so assistive tech read the whole heading as one run-on word.
        if (unit.kind === 'space') return unit.content

        // both 'word' and 'element' kinds get the animation span wrapper
        return (
          <span
            key={i}
            data-aword=""
            data-cumchars={unit.cumChars}
            className="atext-word"
          >
            {unit.content}
          </span>
        )
      })}
    </Tag>
  )
}
