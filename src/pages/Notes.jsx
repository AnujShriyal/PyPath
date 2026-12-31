import { Download, ArrowUpRight, ArrowRight } from 'lucide-react'
import FormattedText from '../components/FormattedText'
import { lessons, trackFor, number } from '../data/curriculum'

function download(entries) {
  const md = entries
    .map(([id, n]) =>
      [
        '## ' + lessons[id].title,
        lessons[id].context.replaceAll('|', '`'),
        lessons[id].idea.replaceAll('|', '`'),
        '```python\n' + n.code + '\n```',
        'Output\n\n```\n' + n.output + '\n```',
        n.memo,
      ].join('\n\n'),
    )
    .join('\n\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown' }))
  a.download = 'PyPath-notes.md'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
export default function Notes({ data, setData }) {
  const entries = Object.entries(data.notes)
  function edit(id, memo) {
    setData((prev) => ({
      ...prev,
      notes: { ...prev.notes, [id]: { ...prev.notes[id], memo } },
    }))
  }
  return (
    <article className="single">
      <div className="title">
        <h1>My Notes</h1>
        {entries.length > 0 && (
          <button className="primary" onClick={() => download(entries)}>
            <Download />
            Export notes
          </button>
        )}
      </div>
      {entries.length ? (
        entries.map(([id, n]) => (
          <section key={id} className="note">
            <button onClick={() => (location.hash = '/learn/' + (+id + 1))}>
              {trackFor(+id).title} · {number(+id)} <ArrowUpRight />
            </button>
            <h2>{lessons[id].title}</h2>
            <FormattedText>{lessons[id].context}</FormattedText>
            <FormattedText>{lessons[id].idea}</FormattedText>
            <pre>{n.code}</pre>
            <b>Output</b>
            <pre>{n.output}</pre>
            <label>
              My thoughts
              <textarea
                placeholder="Add a reminder…"
                value={n.memo ?? ''}
                onChange={(e) => edit(id, e.target.value)}
              />
            </label>
          </section>
        ))
      ) : (
        <div className="empty">
          <img src="./images/duck.svg" width="72" alt="" />
          <h2>Your notebook is ready</h2>
          <p>
            Finish a lesson to save its key idea, your code and the output here
            automatically.
          </p>
          <button
            onClick={() => (location.hash = '/learn/' + (data.current + 1))}
            className="primary"
          >
            Go to lessons <ArrowRight />
          </button>
        </div>
      )}
    </article>
  )
}
