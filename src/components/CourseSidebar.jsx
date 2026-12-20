import { useState } from 'react'
import { Check, ChevronUp, ChevronDown, Play } from 'lucide-react'
import { completed } from '../data/curriculum'
import Icon from './Icon'
function Unit({ unit, notes, current, start }) {
  const [open, setOpen] = useState(() =>
    unit.lessons.some((l) => l.id === current),
  )
  return (
    <section>
      <button
        className="unit"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span>
          <Icon name={unit.symbol} />
        </span>
        {unit.title}
        {open ? <ChevronUp /> : <ChevronDown />}
      </button>
      {open && (
        <div className="rows">
          {unit.lessons.map(({ id, title }) => (
            <button
              key={id}
              className={
                'row ' +
                (id === current ? 'selected ' : '') +
                (notes[id] ? 'done' : '')
              }
              onClick={() => (location.hash = '/learn/' + (id + 1))}
            >
              <span>{notes[id] ? <Check /> : id + 1 - start}</span>
              {title}
              {id === current && <Play />}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
export default function CourseSidebar({ track, current, notes, expanded }) {
  const done = completed(notes, track),
    size = track.lessons.length
  return (
    <aside className={expanded ? 'expanded' : ''}>
      <div className="progress">
        <h2>{track.title}</h2>
        <div>
          {done} of {size} lessons completed{' '}
          <b>{Math.round((done / size) * 100)}%</b>
        </div>
        <progress value={done} max={size} />
      </div>
      {track.units.map((unit) => (
        <Unit
          key={unit.title}
          unit={unit}
          notes={notes}
          current={current}
          start={track.start}
        />
      ))}
    </aside>
  )
}
