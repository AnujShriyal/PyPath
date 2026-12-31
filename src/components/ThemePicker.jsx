import { useEffect, useState } from 'react'
import { Monitor, Moon, Sun } from 'lucide-react'

const icons = { system: Monitor, light: Sun, dark: Moon }
const key = 'pypath-theme'

export default function ThemePicker() {
  const [mode, setMode] = useState(
    document.documentElement.dataset.theme || 'system',
  )
  function apply(value) {
    const root = document.documentElement
    if (value === 'dark' || value === 'light') root.dataset.theme = value
    else delete root.dataset.theme
    setMode(root.dataset.theme || 'system')
    window.dispatchEvent(new Event('pypath-theme-change'))
  }
  useEffect(() => {
    function sync(event) {
      if (event.key === key || event.key === null) apply(event.newValue)
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  const Icon = icons[mode]
  return (
    <div className="themePicker" title={`Theme · ${mode}`}>
      <Icon aria-hidden="true" />
      <select
        aria-label="Theme"
        value={mode}
        onChange={(event) => {
          const value = event.target.value
          apply(value)
          try {
            localStorage.setItem(key, value)
          } catch {
            /* Storage is optional. */
          }
        }}
      >
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </div>
  )
}
