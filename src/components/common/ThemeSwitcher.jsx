import { Moon, Sun, Monitor, Palette } from 'lucide-react'
import { useState } from 'react'
import useTheme from '../../hooks/useTheme.js'
import { THEMES } from '../../utils/constants.js'
export default function ThemeSwitcher({ mobile = false }) {
  const [open, setOpen] = useState(false)
  const { accent, mode, setAccent, setMode } = useTheme()
  return <div className={`theme-switcher ${mobile ? 'theme-mobile' : ''}`}>
    {!mobile && <button className="icon-button" aria-label="Theme settings" aria-expanded={open} onClick={() => setOpen(!open)}><Palette size={19} /></button>}
    {(mobile || open) && <div className="theme-popover" role={mobile ? undefined : "dialog"} aria-label={mobile ? undefined : "Theme settings"}><div className="theme-title">Accent colour</div><div className="swatches">{THEMES.map((theme) => <button key={theme.id} className={`swatch ${accent === theme.id ? 'selected' : ''}`} style={{ '--swatch': theme.color }} aria-label={theme.name} title={theme.name} aria-pressed={accent === theme.id} onClick={() => setAccent(theme.id)} />)}</div><div className="theme-names">{THEMES.find((theme) => theme.id === accent)?.name}</div><div className="theme-title mode-title">{mobile ? "Display mode" : "Appearance"}</div><div className="mode-options">{[['light', Sun, 'Light'], ['dark', Moon, 'Dark'], ['system', Monitor, 'System']].map(([id, Icon, label]) => <button key={id} className={mode === id ? 'mode-selected' : ''} onClick={() => setMode(id)} aria-pressed={mode === id}><Icon size={15} />{label}</button>)}</div></div>}
  </div>
}
