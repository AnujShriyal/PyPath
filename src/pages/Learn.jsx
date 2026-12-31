import { useState } from 'react'
import {
  BookOpen,
  PencilLine,
  ListPlus,
  List,
  ChevronDown,
  Clock3,
  ArrowRight,
} from 'lucide-react'
import { nextLesson, number, trackFor } from '../data/curriculum'
import { badges, saveSolution, xp } from '../utils/progress'
import { ProjectGuide, ProjectPreview } from '../components/Projects'
import { helperCode } from '../utils/projects'
import CourseSidebar from '../components/CourseSidebar'
import Editor from '../components/Editor'
import Dialog from '../components/Dialog'
import QuickCheck from '../components/QuickCheck'
import FormattedText from '../components/FormattedText'

function Instructions({ lesson, useStarter }) {
  const { idea, example, result, why, task, scaffold, expected } = lesson
  const lines = scaffold.split('\n')
  if (lesson.project)
    return <ProjectGuide lesson={lesson} useStarter={useStarter} />
  if (lesson.difficulty)
    return (
      <section className="practice interview">
        <h2>
          <PencilLine />
          Interview problem
        </h2>
        <p>{task}</p>
        <FormattedText>{lesson.context}</FormattedText>
        <p>
          <b>Constraints</b> {lesson.constraints}
        </p>
        {lesson.samples.map(({ call, answer }, i) => (
          <div className="demo" key={call}>
            <div>
              <strong>Example {i + 1}</strong>
              <pre>{call}</pre>
            </div>
            <div>
              <strong>Return value</strong>
              <pre>{answer}</pre>
            </div>
          </div>
        ))}
        <p>
          <b>Example 1 explained</b>
        </p>
        <p>{why}</p>
        <QuickCheck check={lesson.check} />
        <pre>{lines[0]}</pre>
        <p>
          Write the function and return your result. Run code calls it on{' '}
          {lesson.caseCount} inputs. No print statement is needed.
        </p>
        <button id="scaffold" onClick={useStarter}>
          <ListPlus />
          Use starter code
        </button>
        <details>
          <summary>Interviewer follow-up</summary>
          <p>{lesson.followUp}</p>
        </details>
      </section>
    )
  return (
    <>
      <div className="intro">
        <h2>
          <BookOpen />
          How it works
        </h2>
        <FormattedText>{idea}</FormattedText>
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
        <FormattedText>{why}</FormattedText>
        <QuickCheck check={lesson.check} />
      </div>
      <div className="practice">
        <h2>
          <PencilLine />
          Your turn
        </h2>
        <FormattedText>{task}</FormattedText>
        {scaffold && (
          <>
            <p>
              Define{' '}
              <code>{lines.find((line) => line.startsWith('def solve('))}</code>{' '}
              and return the answer inside the function. Then start a new line
              at the left edge and type the test call below. The editor checks
              your printed result and tests your function with other inputs.
            </p>
            <pre>{lines.at(-1)}</pre>
          </>
        )}
        <div className="expected">
          <b>Expected output</b>
          <pre>{expected}</pre>
        </div>
        {scaffold && (
          <button id="scaffold" onClick={useStarter}>
            <ListPlus />
            Use starter code
          </button>
        )}
      </div>
    </>
  )
}

export default function Learn({ lesson, data, setData }) {
  const { id, title } = lesson
  if (lesson.project)
    lesson = { ...lesson, helpers: helperCode(lesson, data.notes) }
  const [expanded, setExpanded] = useState(false)
  const [summary, setSummary] = useState(null)
  function finish(code, output, advance) {
    const updated = code === null ? data : saveSolution(data, id, code, output)
    setData(updated)
    if (!advance) return
    const before = badges(data)
    const unlocked = badges(updated)
      .filter((a, i) => a.won && !before[i].won)
      .map((a) => a.title)
    setSummary({
      fresh: !data.notes[id],
      unlocked,
      built: lesson.project?.lessons.every((l) => updated.notes[l.id]),
      target: nextLesson(updated.notes, id + 1),
    })
  }
  return (
    <>
      <CourseSidebar
        track={trackFor(id)}
        current={id}
        notes={data.notes}
        expanded={expanded}
      />
      <article className={lesson.scaffold ? 'advanced' : ''}>
        <button
          id="course"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <List />
          Course lessons <ChevronDown />
        </button>
        <div className="hero">
          <div>
            <strong>
              {lesson.project
                ? 'Step ' + lesson.step + ' of 3'
                : (lesson.difficulty || 'Lesson') + ' ' + number(id)}
            </strong>
            <Clock3 />
            {lesson.minutes ?? (id < 5 ? 5 : id < 15 ? 8 : 12)} min
          </div>
          <h1>{title}</h1>
        </div>
        <Editor data={data} setData={setData} lesson={lesson} onFinish={finish}>
          {(useStarter) => (
            <Instructions lesson={lesson} useStarter={useStarter} />
          )}
        </Editor>
        {lesson.project && (
          <ProjectPreview project={lesson.project} notes={data.notes} />
        )}
      </article>
      {summary && (
        <Dialog onClose={() => setSummary(null)}>
          <img src="./images/duck.svg" width="66" alt="" />
          <h2>
            {summary.built
              ? lesson.project.title + ' complete!'
              : summary.target == null
                ? 'Course complete!'
                : 'Lesson complete!'}
          </h2>
          {summary.fresh && (
            <p className="earned">+10 XP · {xp(data)} XP total</p>
          )}
          {summary.unlocked.length > 0 && (
            <p>Unlocked {summary.unlocked.join(', ')}</p>
          )}
          <p>Your code, output and key takeaway are saved in My Notes.</p>
          {summary.built && (
            <button
              className="primary"
              onClick={() => {
                setSummary(null)
                document.getElementById('project-preview')?.scrollIntoView()
              }}
            >
              Try your program <ArrowRight />
            </button>
          )}
          <button
            className={summary.built ? 'next-project' : 'primary'}
            onClick={() =>
              (location.hash =
                summary.target == null
                  ? '/notes'
                  : '/learn/' + (summary.target + 1))
            }
          >
            {summary.target == null ? 'Review notes' : 'Next lesson'}{' '}
            <ArrowRight />
          </button>
        </Dialog>
      )}
    </>
  )
}
