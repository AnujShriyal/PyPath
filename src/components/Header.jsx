import { useState } from 'react'
import {
  House,
  BookOpen,
  SquareTerminal,
  NotebookPen,
  Trophy,
  Flame,
  UserRound,
} from 'lucide-react'
import { NameDialog } from './Dialog'
import Account from './Account'
import ThemePicker from './ThemePicker'
import { lessons } from '../data/curriculum'
import { count, streak } from '../utils/progress'
export const routes = {
  home: ['Home', House],
  learn: ['Learn', BookOpen],
  playground: ['Playground', SquareTerminal],
  notes: ['My Notes', NotebookPen],
  leaderboard: ['Leaderboard', Trophy],
}
export default function Header({ page, data, setData, session, sync }) {
  const [open, setOpen] = useState(false)
  const days = streak(data.days)
  const canSignIn = !session.account && session.clientId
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
          <ThemePicker />
          {canSignIn && (
            <a
              className="signInLink"
              href="?signin=1"
              target="_blank"
              rel="noopener"
              title="Sign in in a new tab"
            >
              Sign in
            </a>
          )}
          <button
            id="profile"
            aria-label="Profile and progress"
            title="Profile and progress"
            onClick={() => setOpen(true)}
          >
            {session.account ? data.name[0].toUpperCase() : <UserRound />}
          </button>
        </div>
      </div>
      {open && (
        <NameDialog
          name={data.name}
          onClose={() => setOpen(false)}
          onSave={(name) => setData((prev) => ({ ...prev, name }))}
        >
          {canSignIn ? (
            <p>
              Your guest work stays in this browser.{' '}
              <a href="?signin=1" target="_blank" rel="noopener">
                Sign in in a new tab
              </a>
            </p>
          ) : (
            <Account session={session} data={data} sync={sync} />
          )}
          <p>
            {count(data)} of {lessons.length} lessons complete · {days} day
            streak
          </p>
          <p>
            Complete a lesson or rerun a correct solution each day to keep your
            streak. If you join the leaderboard, your name and scores are
            shared.
          </p>
        </NameDialog>
      )}
    </header>
  )
}
