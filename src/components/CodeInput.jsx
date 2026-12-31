import { useRef, useLayoutEffect } from 'react'

import { indent, tabEdit } from '../utils/indent'

function highlight(code) {
  return code
    .split(
      /("[^"\n]*"|'[^'\n]*'|#.*|\b(?:print|len|range|if|else|def|for|in|return|False|True|while|import|from|class|try|except|yield|None|\d+)\b)/g,
    )
    .map((token, i) => {
      if (i % 2 === 0) return token
      const type = token.startsWith('#')
        ? 'comment'
        : /^['"]/.test(token)
          ? 'string'
          : /^(print|len|range)$/.test(token)
            ? 'fun'
            : 'keyword'
      return (
        <span className={type} key={i}>
          {token}
        </span>
      )
    })
}
export default function CodeInput({ code, change, run, selection }) {
  const releaseTab = useRef(false)
  const lines = useRef(null),
    highlighted = useRef(null),
    input = useRef(null)
  function scroll() {
    lines.current.scrollTop = highlighted.current.scrollTop =
      input.current.scrollTop
    highlighted.current.scrollLeft = input.current.scrollLeft
  }
  useLayoutEffect(() => {
    const el = input.current
    if (selection.current !== null) {
      const start = selection.current
      el.focus()
      el.setSelectionRange(start, start + 3)
      el.scrollTop = Math.max(
        0,
        (code.slice(0, start).split('\n').length - 4) *
          parseFloat(getComputedStyle(el).lineHeight),
      )
      selection.current = null
    }
    scroll()
  }, [code, selection])
  function keydown(e) {
    const el = e.currentTarget
    const { selectionStart: start, selectionEnd: end } = el
    if (e.isComposing || e.nativeEvent.isComposing) return
    const escape = releaseTab.current
    releaseTab.current = e.key === 'Escape'
    if (e.key === 'Tab') {
      if (escape || e.ctrlKey || e.metaKey || e.altKey) return
      e.preventDefault()
      const direction = el.selectionDirection
      const edit = tabEdit(code, start, end, e.shiftKey)
      if (code.slice(edit.from, edit.to) === edit.text) return
      el.setRangeText(edit.text, edit.from, edit.to)
      el.setSelectionRange(edit.start, edit.end, direction)
      change(el.value)
      return
    }
    const line = code.slice(0, start).split('\n').pop()
    if (e.key === 'Backspace' && start === end && /^(    )+$/.test(line)) {
      e.preventDefault()
      el.setRangeText('', start - 4, start, 'end')
      change(el.value)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (e.ctrlKey || e.metaKey) return run()
      const padding =
        line.match(/^ */)[0] + (line.trimEnd().endsWith(':') ? indent : '')
      el.setRangeText('\n' + padding, start, end, 'end')
      change(el.value)
    }
  }
  return (
    <div className="source">
      <pre id="lines" aria-hidden="true" ref={lines}>
        {code
          .split('\n')
          .map((_, i) => i + 1)
          .join('\n') + '\n'}
      </pre>
      <pre id="highlight" aria-hidden="true" ref={highlighted}>
        {highlight(code)}
        {'\n'}
      </pre>
      <textarea
        ref={input}
        id="code"
        wrap="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label="Python code"
        aria-description="Tab indents, Shift+Tab outdents. Press Escape then Tab to leave the editor."
        title="Tab to indent · Shift+Tab to outdent · Escape then Tab to leave"
        onBlur={() => {
          releaseTab.current = false
        }}
        placeholder="Write your Python code here…"
        value={code}
        onChange={(e) => change(e.target.value)}
        onScroll={scroll}
        onKeyDown={keydown}
      />
    </div>
  )
}
