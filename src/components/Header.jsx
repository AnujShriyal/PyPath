import { useState } from 'react'
import {
  House,
  BookOpen,
  SquareTerminal,
  NotebookPen,
  Trophy,
  Flame,
} from 'lucide-react'
import { NameDialog } from './Dialog'
import { lessons } from '../data/curriculum'
import { count, streak } from '../utils/progress'
export const routes = {
  home: ['Home', House],
  learn: ['Learn', BookOpen],
  playground: ['Playground', SquareTerminal],
  notes: ['My Notes', NotebookPen],
  leaderboard: ['Leaderboard', Trophy],
}
export default function Header({ page, data, setData }) {
  const [open, setOpen] = useState(false)
  const days = streak(data.days)
  return (
    <header>
      <div className="bar">
        <button className="brand" onClick={() => (location.hash = '/home')}>
          <img src="./images/duck.svg" alt="" />
          Py<span>Path</span>
        </button>
        <nav>
          {Object.entries(routes).map(([slug, [title, Icon]]) => (
            <button
              key={slug}
              className={slug === page ? 'active' : ''}
              onClick={() =>
                (location.hash =
                  slug === 'learn'
                    ? '/learn/' + (data.current + 1)
                    : '/' + slug)
              }
            >
              <Icon />
              {title}
            </button>
          ))}
        </nav>
        <div className="user">
          <span title="Consecutive days of successful practice">
            <Flame />
            {days} day streak
          </span>
          <button
            id="profile"
            title="Profile and progress"
            onClick={() => setOpen(true)}
          >
            {data.name[0].toUpperCase()}
          </button>
        </div>
      </div>
      {open && (
        <NameDialog
          name={data.name}
          onClose={() => setOpen(false)}
          onSave={(name) => setData((prev) => ({ ...prev, name }))}
        >
          <p>
            {count(data)} of {lessons.length} lessons complete · {days} day
            streak
          </p>
          <p>
            Complete a lesson or rerun a correct solution each day to keep your
            streak. Your notes stay in this browser. If you join the
            leaderboard, your name and scores are shared.
          </p>
        </NameDialog>
      )}
    </header>
  )
}
