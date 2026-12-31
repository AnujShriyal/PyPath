import { useState } from 'react'
import { ArrowRight, BookOpen, Search } from 'lucide-react'
import {
  completed,
  lessons,
  nextLesson,
  number,
  trackFor,
  tracks,
} from '../data/curriculum'
import { count } from '../utils/progress'
import { ProjectRoadmap } from '../components/Projects'
import Icon from '../components/Icon'

function Path({ track, data }) {
  const { notes, current, drafts } = data
  const done = completed(notes, track),
    size = track.lessons.length
  const resume =
    track === trackFor(current) && !notes[current] && drafts[current]?.trim()
      ? current
      : (track.lessons.find((l) => !notes[l.id])?.id ?? track.start)
  return (
    <a href={'#/learn/' + (resume + 1)} className="path">
      <div className="badge">
        <span>
          <Icon name={track.symbol} />
        </span>
        {track.level}
      </div>
      <h3>{track.title}</h3>
      <p>{track.description}</p>
      <div className="meta">
        <BookOpen />
        {size} lessons{' '}
        <b>
          {done === size ? 'Review' : done ? 'Continue' : 'Start path'}{' '}
          <ArrowRight />
        </b>
      </div>
      <progress
        value={done}
        max={size}
        aria-label={track.title + ' progress'}
      />
    </a>
  )
}
function Library({ notes }) {
  const [search, setSearch] = useState('')
  const query = search.trim().toLowerCase()
  const results = tracks.map((t) => {
    const matches = t.lessons.filter((l) =>
      [
        l.title,
        l.idea,
        l.difficulty,
        l.task,
        l.category,
        t.title,
        t.description,
      ]
        .join(' ')
        .toLowerCase()
        .includes(query),
    )
    if (!matches.length) return null
    return (
      <details key={t.title} open={!!query}>
        <summary>
          {t.title}{' '}
          <small>
            {completed(notes, t)} / {t.lessons.length}
          </small>
        </summary>
        {matches.map((l) => (
          <a key={l.id} href={'#/learn/' + (l.id + 1)}>
            <span>{notes[l.id] ? '✓' : number(l.id)}</span>
            {l.title}
            <small>{l.difficulty || l.category}</small>
          </a>
        ))}
      </details>
    )
  })
  return (
    <>
      <div className="title library">
        <h2>Lesson library</h2>
        <label>
          <Search />
          <input
            id="search"
            type="search"
            placeholder="Search lessons or difficulty"
            aria-label="Search lessons"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </div>
      <div id="catalog">
        {results.some(Boolean) ? (
          results
        ) : (
          <p>No matching lessons. Try “lists” or “search”.</p>
        )}
      </div>
    </>
  )
}
export default function Home({ data }) {
  const target = nextLesson(data.notes, data.current) ?? 0
  const returning =
    count(data) > 0 || data.drafts[data.current]?.trim() || data.current > 0
  return (
    <div className="home">
      <div className="welcome">
        <h1>
          {returning ? 'Continue learning' : 'Learn Python, step by step.'}
        </h1>
        <p>
          {returning
            ? lessons[target].title + ' · ' + trackFor(target).title
            : 'Write real code in your browser, from your first print statement to graph algorithms. Get automatic notes after every lesson.'}
        </p>
        <button
          className="primary"
          onClick={() => (location.hash = '/learn/' + (target + 1))}
        >
          {returning ? 'Resume lesson' : 'Start learning'}
          <ArrowRight />
        </button>
      </div>
      <div className="title">
        <h2>Learning paths</h2>
        <span>
          {count(data)} of {lessons.length} lessons completed
        </span>
      </div>
      <p className="guide-line">
        Start with Python Basics, then{' '}
        <a
          href="#projects"
          onClick={(e) => {
            e.preventDefault()
            document.getElementById('projects').scrollIntoView()
          }}
        >
          build your first project
        </a>
        . Study Essentials before tackling DSA and interview problems.
      </p>
      <div className="cards">
        {tracks.slice(0, 4).map((t) => (
          <Path key={t.start} track={t} data={data} />
        ))}
      </div>
      <ProjectRoadmap notes={data.notes} />
      <Library notes={data.notes} />
    </div>
  )
}
