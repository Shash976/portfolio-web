import { useEffect, useRef, useCallback } from 'react'
import HandwrittenName, { nameWriteMs } from './HandwrittenName'
import { loader } from '../content/site'

const HOLD_MS     = 400   // the finished name sits for a beat before the page
const FALLBACK_MS = 1200  // slack on top of the write, so nobody can be stranded

/**
 * The name is written once, here, and then handed straight to the hero, which
 * shows it already written. Animating it a second time in the hero would spend
 * the same moment twice and land neither.
 *
 * The ink is Shashwat's own hand -- src/assets/handwriting/name.svg, replayed
 * stroke by stroke by HandwrittenName. Colour arrives through currentColor, so
 * switching theme mid-write does not restart it.
 */
export default function Loader({ onDone }) {
  const doneRef = useRef(false)
  const holdRef = useRef(null)

  const finish = useCallback(() => {
    if (doneRef.current) return
    doneRef.current = true
    clearTimeout(holdRef.current)
    onDone?.()
  }, [onDone])

  const onWritten = useCallback(() => {
    holdRef.current = setTimeout(finish, HOLD_MS)
  }, [finish])

  useEffect(() => () => clearTimeout(holdRef.current), [])

  // Belt and braces. If the strokes cannot be measured, or a frame never comes,
  // the page still arrives -- nothing on this site waits on an animation.
  useEffect(() => {
    const t = setTimeout(finish, nameWriteMs + HOLD_MS + FALLBACK_MS)
    return () => clearTimeout(t)
  }, [finish])

  // Any key or click gets past it. Nobody should be held on a loading screen.
  useEffect(() => {
    const skip = () => finish()
    window.addEventListener('keydown', skip)
    return () => window.removeEventListener('keydown', skip)
  }, [finish])

  return (
    <div className="loader" onClick={finish}>
      <HandwrittenName animate onDone={onWritten} className="loader-name" />
      <p className="loader-sub" role="status">{loader.status}</p>
      <button type="button" className="loader-skip" onClick={finish}>{loader.skip}</button>
    </div>
  )
}
