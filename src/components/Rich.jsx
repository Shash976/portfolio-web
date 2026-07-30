/**
 * Inline markup for content files, so copy stays as plain strings and nobody
 * has to open a component to change a sentence.
 *
 *   **text**      bold
 *   {blue|text}   second pen — a term worth noticing
 *   {red|text}    correction pen — the point of the sentence, underlined
 *
 * Red and blue mean something on this page ("published", "patent filed", "this
 * is the point"). Do not reach for them decoratively.
 *
 * `parseRich` returns an ARRAY, not a fragment, so it can be handed straight to
 * AnimatedText -- which walks arrays and splits plain strings into per-word
 * spans, while treating each element as one atomic unit.
 */

const TOKEN = /(\*\*[^*]+\*\*|\{(?:blue|red)\|[^}]+\})/g

export function parseRich(text) {
  if (text == null) return []
  if (typeof text !== 'string') return [text]

  return text.split(TOKEN).filter(Boolean).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('{blue|')) {
      return <span key={i} className="ink-blue">{part.slice(6, -1)}</span>
    }
    if (part.startsWith('{red|')) {
      return <span key={i} className="ink-red">{part.slice(5, -1)}</span>
    }
    return part
  })
}

/** For places that are not inside an AnimatedText. */
export default function Rich({ text }) {
  return <>{parseRich(text)}</>
}
