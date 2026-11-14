import { useCallback, useEffect, useMemo, useState } from 'react'
import { THEMES } from '../utils/constants.js'
import { ThemeContext } from './ThemeState.js'
function readSaved() {
  try { return JSON.parse(localStorage.getItem('fixkart-theme')) || {} } catch { return {} }
}
export function ThemeProvider({ children }) {
  const saved = readSaved()
  const [accent, setAccent] = useState(THEMES.some((theme) => theme.id === saved.accent) ? saved.accent : 'ocean')
  const [mode, setMode] = useState(['light', 'dark', 'system'].includes(saved.mode) ? saved.mode : 'system')
  const apply = useCallback(() => {
    const color = THEMES.find((theme) => theme.id === accent)?.color || THEMES[0].color
    const dark = mode === 'dark' || (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    document.documentElement.dataset.theme = accent
    document.documentElement.dataset.mode = dark ? 'dark' : 'light'
    document.documentElement.style.setProperty('--accent', color)
    document.documentElement.style.setProperty('--accent-soft', `${color}18`)
  }, [accent, mode])
  useEffect(() => {
    apply()
    localStorage.setItem('fixkart-theme', JSON.stringify({ accent, mode }))
    if (mode !== 'system') return undefined
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const listener = () => apply()
    media.addEventListener('change', listener)
    return () => media.removeEventListener('change', listener)
  }, [accent, mode, apply])
  const value = useMemo(() => ({ accent, mode, setAccent, setMode }), [accent, mode])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
