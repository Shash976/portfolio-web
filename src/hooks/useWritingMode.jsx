import { createContext, useContext, useEffect, useState } from 'react'
import { fonts } from '../theme'

const WritingModeContext = createContext(null)

export function WritingModeProvider({ children }) {
  const [isHandwriting, setIsHandwriting] = useState(() => {
    const saved = localStorage.getItem('sg-writing-mode')
    const hand = saved !== 'readable'
    // Apply synchronously inside useState init so there is no font flash on first render.
    // useTheme already set --font-hand = fonts.hand at module load, so we only need
    // to override it if we're starting in readable mode.
    const html = document.documentElement
    html.setAttribute('data-writing', hand ? 'hand' : 'readable')
    if (!hand) {
      // Override both font vars synchronously before first paint
      html.style.setProperty('--font-hand', fonts.readable)
      html.style.setProperty('--font-body', fonts.readable)
    }
    return hand
  })

  useEffect(() => {
    const html = document.documentElement
    if (isHandwriting) {
      html.setAttribute('data-writing', 'hand')
      html.style.setProperty('--font-hand', fonts.hand)
      html.style.setProperty('--font-body', fonts.body)
      localStorage.setItem('sg-writing-mode', 'hand')
    } else {
      html.setAttribute('data-writing', 'readable')
      html.style.setProperty('--font-hand', fonts.readable)
      html.style.setProperty('--font-body', fonts.readable)
      localStorage.setItem('sg-writing-mode', 'readable')
    }
  }, [isHandwriting])

  const toggle = () => setIsHandwriting(h => !h)

  return (
    <WritingModeContext.Provider value={{ isHandwriting, toggle }}>
      {children}
    </WritingModeContext.Provider>
  )
}

export function useWritingMode() {
  const ctx = useContext(WritingModeContext)
  // Graceful fallback if used outside provider
  return ctx ?? { isHandwriting: true, toggle: () => {} }
}
