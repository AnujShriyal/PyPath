import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown, Monitor, Moon, Sun } from 'lucide-react'
import '../styles/theme.css'

const icons = { light: Sun, dark: Moon, system: Monitor }
const key = 'pypath-theme'

export default function ThemePicker() {
  const [open, setOpen] = useState(false)
  const id = useId()
  const picker = useRef(null)
  const trigger = useRef(null)
  const tray = useRef(null)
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
  useEffect(() => {
    if (!open) return
    tray.current
      .querySelector('[aria-pressed="true"]')
      .focus({ preventScroll: true })
    function dismiss(event) {
      if (!picker.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open])
  function close() {
    setOpen(false)
    trigger.current.focus({ preventScroll: true })
  }
  function navigate(event) {
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
      return
    }
    const buttons = Array.from(tray.current.querySelectorAll('button'))
    const index = buttons.indexOf(event.target)
    const next = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: buttons.length - 1,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    buttons[(next + buttons.length) % buttons.length].focus()
  }
  function choose(value) {
    apply(value)
    try {
      localStorage.setItem(key, value)
    } catch {
      /* Storage is optional. */
    }
    close()
  }
  const Icon = icons[mode]
  return (
    <div className="themePicker" ref={picker}>
      <button
        ref={trigger}
        className="themeTrigger"
        title="Change theme"
        aria-label={`Theme, ${mode}`}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
      >
        <Icon aria-hidden="true" />
        <ChevronDown aria-hidden="true" />
      </button>
      {open && (
        <div
          ref={tray}
          id={id}
          role="group"
          aria-label="Appearance"
          className="themeTray"
          onKeyDown={navigate}
        >
          <strong>Appearance</strong>
          <div className="themeChoices">
            {Object.entries(icons).map(([value, Symbol]) => (
              <button
                key={value}
                aria-pressed={value === mode}
                onClick={() => choose(value)}
              >
                <i aria-hidden="true" className={`themeSample ${value}`}>
                  {value === mode && <Check />}
                </i>
                <Symbol aria-hidden="true" />
                {value[0].toUpperCase() + value.slice(1)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
