import { useState, useRef, useEffect, useCallback } from 'react'
const tips = {
  IndentationError: 'Indent lines inside a block by four spaces.',
  SyntaxError: 'Check your quotes, parentheses and colons.',
  NameError:
    'Check spelling and define names before using them. Put text in quotes.',
  TypeError: 'Check what kind of value each operation needs.',
  IndexError: 'List positions start at 0 and stop one before the length.',
}

export function usePython() {
  const [result, setResult] = useState(null)
  const active = useRef(null)
  const stop = useCallback(() => {
    active.current?.worker.terminate()
    clearTimeout(active.current?.timer)
    active.current = null
  }, [])
  useEffect(() => stop, [stop])
  function clear() {
    stop()
    setResult(null)
  }
  function run(code, lesson, onSuccess) {
    if (active.current) return
    if (lesson && (!code.trim() || (lesson.scaffold && code.includes('___')))) {
      setResult({
        error: code.trim()
          ? 'Replace ___ with your own code. See the hint below if you get stuck.'
          : 'Type your code in the editor first. Use the example above as a guide.',
      })
      return
    }
    setResult({ running: true })
    const worker = new Worker('./workers/python.js')
    function finish({ error, output, valid, detail }) {
      if (active.current?.worker !== worker) return
      stop()
      if (error) {
        const tip = Object.entries(tips).find(([name]) =>
          error.includes(name),
        )?.[1]
        setResult({ error: tip ? error + '\n' + tip : error })
        return
      }
      const passed = !!lesson && valid && output === lesson.expected
      setResult({ output, passed, detail })
      if (passed) onSuccess(output)
    }
    const timer = setTimeout(
      () =>
        finish({
          error: 'Time limit reached. Check for a loop that never ends.',
        }),
      12000,
    )
    active.current = { worker, timer }
    worker.onmessage = (e) => finish(e.data)
    worker.onerror = () =>
      finish({
        error: 'Python could not start. Refresh the page and try again.',
      })
    worker.postMessage({ code, rule: lesson?.rule,target:lesson?.target,helpers:lesson?.helpers })
  }
  return { result, clear, run }
}
