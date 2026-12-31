import { useState, useRef, useEffect } from 'react'
import {
  ArrowRight,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Lightbulb,
  Play,
  RotateCcw,
  Terminal,
  Trash2,
} from 'lucide-react'
import { usePython } from '../hooks/usePython'
import CodeInput from './CodeInput'

function CompilerTools({ code, lesson }) {
  const [status, setStatus] = useState('')
  const call = lesson?.sample ?? lesson?.samples?.[0]?.call
  const runnable = [lesson?.helpers, code, call && 'print(' + call + ')']
    .filter(Boolean)
    .join('\n\n')
  useEffect(() => {
    setStatus('')
  }, [runnable])
  async function copy() {
    try {
      await navigator.clipboard.writeText(runnable)
      setStatus('copied')
    } catch {
      setStatus('manual')
    }
  }
  return (
    <div className="compilerTools">
      <button
        disabled={!code.trim()}
        onClick={copy}
        title={
          call
            ? 'Includes the example call and any required helpers'
            : 'Copy your current code'
        }
      >
        <Copy />
        {call ? 'Copy runnable code' : 'Copy code'}
      </button>
      <a
        href="https://www.programiz.com/python-programming/online-compiler/"
        target="_blank"
        rel="noopener noreferrer"
      >
        Open in Programiz <ExternalLink />
      </a>
      {status && (
        <div role="status">
          {status === 'copied' ? (
            'Copied. Paste into Programiz and select Run.'
          ) : (
            <>
              Select and copy this code, then paste it into Programiz.
              <textarea
                readOnly
                aria-label="Code to copy"
                value={runnable}
                onFocus={(e) => e.target.select()}
              />
            </>
          )}
        </div>
      )}
    </div>
  )
}

function Feedback({ result, lesson, done }) {
  if (result?.output === undefined) return null
  const message = result.passed
    ? (lesson.caseCount
        ? 'All ' + lesson.caseCount + ' tests passed! '
        : 'Correct! ') +
      (done
        ? 'Your notes are up to date.'
        : 'Complete the lesson to save your notes.')
    : result.detail ||
      (result.output === lesson.expected
        ? 'The output matches. Try using the approach in the hint.'
        : 'Try again. Expected output:\n' + lesson.expected)
  return (
    <div
      id="feedback"
      role="status"
      className={result.passed ? 'success' : 'retry'}
    >
      {message}
    </div>
  )
}
export default function Editor({ data, setData, lesson, onFinish, children }) {
  const key = lesson?.id ?? 'free'
  const initial = lesson ? '' : 'print("Hello, Python!")'
  const code = data.drafts[key] ?? initial
  const done = !!data.notes[key]
  const [hint, setHint] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const solution = useRef(null)
  const selection = useRef(null),
    tip = useRef(null),
    output = useRef(null)
  const { result, clear, run } = usePython()
  useEffect(() => {
    if (result && !result.running)
      output.current.scrollIntoView({ block: 'nearest' })
  }, [result])
  useEffect(() => {
    if (hint) tip.current.scrollIntoView({ block: 'nearest' })
  }, [hint])
  useEffect(() => {
    if (revealed) solution.current.scrollIntoView({ block: 'nearest' })
  }, [revealed])
  function change(value) {
    clear()
    setData((prev) => ({ ...prev, drafts: { ...prev.drafts, [key]: value } }))
  }
  function scaffold() {
    if (code.trim() && !confirm('Replace your draft with starter code?')) return
    selection.current = lesson.scaffold.indexOf('___')
    change(lesson.scaffold)
  }
  function execute(advance = false) {
    run(code, lesson, (value) => {
      if (advance || done) onFinish(code, value, advance)
    })
  }
  function complete() {
    if (result?.passed) onFinish(code, result.output, true)
    else if (done) onFinish(null, null, true)
    else execute(true)
  }
  return (
    <>
      {children?.(scaffold)}
      <div className="editor">
        <div className="tools">
          <img src="./images/python.svg" alt="" />
          main.py
          <button
            id="reset"
            title="Reset code"
            aria-label="Reset code"
            onClick={() => {
              if (
                code === initial ||
                confirm('Reset this editor? Your current draft will be lost.')
              )
                change(initial)
            }}
          >
            <RotateCcw />
          </button>
          <button
            id="run"
            title="Ctrl + Enter"
            disabled={result?.running}
            onClick={() => execute()}
          >
            <Play />
            Run code
          </button>
        </div>
        <CodeInput
          code={code}
          change={change}
          run={() => execute()}
          selection={selection}
        />
        <div className="console">
          <div>
            <Terminal />
            Output
            <button
              id="clear"
              title="Clear output"
              aria-label="Clear output"
              onClick={clear}
            >
              <Trash2 />
            </button>
          </div>
          <pre
            id="result"
            aria-live="polite"
            className={
              result?.error
                ? 'error'
                : result?.output !== undefined
                  ? ''
                  : 'placeholder'
            }
          >
            {!result
              ? 'Your output will appear here'
              : result.running
                ? 'Running Python…'
                : result.error || result.output || 'Finished with no output.'}
          </pre>
        </div>
      </div>
      {lesson && <Feedback result={result} done={done} lesson={lesson} />}
      <div ref={output} />
      <CompilerTools code={code} lesson={lesson} />
      {lesson && (
        <>
          <div className="actions lessonActions">
            <button
              id="hint"
              aria-expanded={hint}
              aria-controls="tip"
              onClick={() => setHint(!hint)}
            >
              <Lightbulb />
              {hint ? 'Hide hint' : 'Show hint'}
            </button>
            <button
              id="reveal"
              aria-controls="solution"
              aria-expanded={revealed}
              onClick={() => setRevealed(!revealed)}
            >
              {revealed ? <EyeOff /> : <Eye />}
              {revealed ? 'Hide solution' : 'Reveal solution'}
            </button>
            <button
              id="complete"
              className="primary"
              disabled={result?.running}
              onClick={complete}
            >
              {done ? 'Continue' : 'Complete lesson'} <ArrowRight />
            </button>
          </div>
          <div id="tip" hidden={!hint} ref={tip}>
            {lesson.hint}
          </div>
          <div id="solution" hidden={!revealed} ref={solution}>
            <strong>Worked solution</strong>
            {lesson.difficulty && <p>{lesson.idea}</p>}
            <pre>{lesson.solution}</pre>
          </div>
        </>
      )}
    </>
  )
}
