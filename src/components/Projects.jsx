import { useState } from 'react'
import { ArrowRight, Download, ListPlus, Play, Rocket } from 'lucide-react'
import { tracks, lessons } from '../data/curriculum'
import { program, previewCode } from '../utils/projects'
import { usePython } from '../hooks/usePython'
import QuickCheck from './QuickCheck'
import FormattedText from './FormattedText'
import Icon from './Icon'

export function ProjectRoadmap({ notes }) {
  return (
    <section id="projects">
      <div className="title">
        <h2>Guided projects</h2>
        <span>3 programs · 9 challenges</span>
      </div>
      <div className="project-list">
        {tracks[4].units.map((project) => {
          const remaining = project.lessons.filter((l) => !notes[l.id])
          const next = remaining[0] ?? project.lessons.at(-1)
          return (
            <a
              key={project.title}
              href={'#/learn/' + (next.id + 1)}
              className="path"
            >
              <div className="badge">
                <span>
                  <Icon name={project.symbol} />
                </span>
                {3 - remaining.length} of 3 steps
              </div>
              <h3>{project.title}</h3>
              <p>{project.goal}</p>
              <div className="meta">
                <b>
                  {remaining.length === 3
                    ? 'Start project'
                    : remaining.length
                      ? 'Continue'
                      : 'Open program'}{' '}
                  <ArrowRight />
                </b>
              </div>
            </a>
          )
        })}
      </div>
    </section>
  )
}

export function ProjectGuide({ lesson, useStarter }) {
  const {
    project,
    title,
    idea,
    example,
    result,
    why,
    task,
    scaffold,
    expected,
    sample,
    helpers,
  } = lesson
  return (
    <>
      <section className="intro project-guide">
        <h2>
          <Rocket />
          {project.title}
        </h2>
        <p>{project.goal}</p>
        <div className="stepLinks">
          {project.lessons.map((s, i) => (
            <a
              key={s.id}
              aria-current={s.id === lesson.id ? 'step' : undefined}
              href={'#/learn/' + (s.id + 1)}
            >
              {i + 1}. {s.title}
            </a>
          ))}
        </div>
        <details>
          <summary>Review the basics</summary>
          {project.review.map((id) => (
            <a key={id} href={'#/learn/' + (id + 1)}>
              {lessons[id].title}
            </a>
          ))}
        </details>
        <p>{idea}</p>
        <FormattedText>{lesson.context}</FormattedText>
        <div className="demo">
          <div>
            <strong>Example</strong>
            <pre>{example}</pre>
          </div>
          <div>
            <strong>Output</strong>
            <pre>{result}</pre>
          </div>
        </div>
        <p>{why}</p>
        <QuickCheck check={lesson.check} />
        {helpers && (
          <details>
            <summary>Available functions from earlier steps</summary>
            <p>
              Saved solutions load automatically. A reference version fills in
              for any unfinished step.
            </p>
            <pre>{helpers}</pre>
          </details>
        )}
      </section>
      <section className="practice">
        <h2>{title}</h2>
        <p>{task}</p>
        <pre>{scaffold.split('\n')[0]}</pre>
        <p>
          Write this function only. Run code checks {lesson.caseCount} inputs
          for you.
        </p>
        <div className="expected">
          <b>{sample} should return</b>
          <pre>{expected}</pre>
        </div>
        <button id="scaffold" onClick={useStarter}>
          <ListPlus />
          Use starter code
        </button>
      </section>
    </>
  )
}

function download(project, source) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([source], { type: 'text/plain' }))
  link.download = project.title.toLowerCase().replaceAll(' ', '_') + '.py'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export function ProjectPreview({ project, notes }) {
  const [values, setValues] = useState(() =>
    project.fields.map(([, value]) => value),
  )
  const { run, result, clear } = usePython()
  const remaining = project.lessons.filter((l) => !notes[l.id])
  if (remaining.length)
    return (
      <section className="practice preview">
        <h2>Finish your {project.title.toLowerCase()}</h2>
        <p>
          Complete all three steps to try your program and download it as a
          Python file.
        </p>
        {remaining.map((l) => (
          <a key={l.id} href={'#/learn/' + (l.id + 1)}>
            {l.title} <ArrowRight />
          </a>
        ))}
      </section>
    )
  const source = program(project, notes)
  return (
    <section className="practice preview" id="project-preview">
      <h2>
        <Rocket />
        Try your {project.title.toLowerCase()}
      </h2>
      <p>
        This runs your three saved functions together. Edit the inputs below to
        test a different result.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          run(previewCode(source, values))
        }}
      >
        {project.fields.map(([label, initial], i) => {
          const Field = initial.includes('\n') ? 'textarea' : 'input'
          return (
            <label key={label}>
              {label}
              <Field
                rows={5}
                value={values[i]}
                onChange={(e) => {
                  clear()
                  setValues(
                    values.map((v, j) => (i === j ? e.target.value : v)),
                  )
                }}
              />
            </label>
          )
        })}
        <div className="actions">
          <button className="primary" disabled={result?.running}>
            <Play />
            Run project
          </button>
          <button type="button" onClick={() => download(project, source)}>
            <Download />
            Download .py
          </button>
        </div>
      </form>
      {result && (
        <pre role="status">
          {result.running ? 'Running…' : result.error || result.output}
        </pre>
      )}
      <details>
        <summary>How the pieces fit together</summary>
        <p>
          Each input() reads a line of text. The preview supplies your form
          entries in order. Download the file and run it with Python 3 to type
          answers in a terminal.
        </p>
        <pre>{source}</pre>
      </details>
      <p>
        <b>Next challenge</b> · {project.extend}
      </p>
    </section>
  )
}
