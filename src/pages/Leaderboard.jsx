import { useState } from 'react'
import { ArrowRight, Zap, CircleCheck, RefreshCw, Trophy } from 'lucide-react'
import Icon from '../components/Icon'
import { NameDialog } from '../components/Dialog'
import { xp, badges } from '../utils/progress'

function Achievements({ data }) {
  const list = badges(data)
  const points = xp(data),
    level = Math.floor(points / 100) + 1
  return (
    <div className="side">
      <section className="level">
        <div>
          <Zap />
          Level {level}
          <b>{points} XP</b>
        </div>
        <progress value={points % 100} max="100" />
        {100 - (points % 100)} XP to level {level + 1}
      </section>
      <section className="awards">
        <h2>
          Achievements{' '}
          <small>
            {list.filter((a) => a.won).length} / {list.length}
          </small>
        </h2>
        {list.map((a) => (
          <div key={a.title} className={'award ' + (a.won ? 'won' : '')}>
            <span>
              <Icon name={a.symbol} />
            </span>
            <div>
              <b>{a.title}</b>
              <small>{a.description}</small>
            </div>
            {a.won ? (
              <CircleCheck />
            ) : (
              <small>
                {a.value}/{a.goal}
              </small>
            )}
          </div>
        ))}
      </section>
    </div>
  )
}
function Rankings({ rows, period }) {
  if (!rows.length)
    return (
      <div className="noRanks">
        <Trophy />
        <h2>No learners yet</h2>
        <p>Be the first to join this leaderboard.</p>
      </div>
    )
  const sorted = rows.slice().sort((a, b) => b[period] - a[period])
  let place = 0
  return (
    <>
      <div className="rankLabels">
        <span>Rank</span>
        <span>Learner</span>
        <span>Score</span>
      </div>
      {sorted.map((row, i) => {
        if (!i || sorted[i - 1][period] !== row[period]) place = i + 1
        return (
          <div key={i} className={'rankRow ' + (row.mine ? 'mine' : '')}>
            <b>{row[period] ? place : '–'}</b>
            <span>{row.name[0].toUpperCase()}</span>
            <strong>
              {row.name}
              {row.mine ? ' (you)' : ''}
            </strong>
            <b>{row[period]} XP</b>
          </div>
        )
      })}
    </>
  )
}
export default function Leaderboard({ data, setData, scores }) {
  const [period, setPeriod] = useState('xp')
  const [joining, setJoining] = useState(false)
  const { board, error, update } = scores
  function join(name) {
    setData((prev) => ({ ...prev, name }))
    update('join', name)
  }
  return (
    <div className="league">
      <div className="leagueHead">
        <div>
          <h1>Leaderboard</h1>
          <p>Earn 10 XP for each new lesson you complete.</p>
        </div>
        <button
          className="primary"
          onClick={() => (location.hash = '/learn/' + (data.current + 1))}
        >
          Keep learning <ArrowRight />
        </button>
      </div>
      <div className="leagueGrid">
        <div className="standings">
          <div className="tabs">
            {Object.entries({
              xp: 'All time',
              week: 'This week',
              dsa: 'DSA',
            }).map(([id, label]) => (
              <button
                key={id}
                aria-pressed={period === id}
                onClick={() => setPeriod(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="boardInfo">
            <span>
              {period === 'week'
                ? 'New lessons synced since Monday, 00:00 UTC'
                : period === 'dsa'
                  ? 'Data Structures & Algorithms lessons only'
                  : 'All completed lessons across the three paths'}
            </span>
            <button
              id="refresh"
              aria-label="Refresh scores"
              onClick={() => update()}
            >
              <RefreshCw />
            </button>
          </div>
          {error && (
            <p role="alert">
              Shared rankings are unavailable. Your XP and achievements are
              saved locally.
            </p>
          )}
          {board ? (
            <>
              <Rankings rows={board.rows} period={period} />
              <div className="joinBox">
                {board.joined ? (
                  <>
                    <span>
                      Your scores are visible to other learners on this server.
                    </span>
                    <button onClick={() => update('leave')}>
                      Leave leaderboard
                    </button>
                  </>
                ) : (
                  <>
                    <span>
                      Share your display name and scores with other learners on
                      this server.
                    </span>
                    <button
                      className="primary"
                      onClick={() => setJoining(true)}
                    >
                      Join leaderboard
                    </button>
                  </>
                )}
              </div>
            </>
          ) : (
            !error && <p>Loading leaderboard…</p>
          )}
        </div>
        <Achievements data={data} />
      </div>
      {joining && (
        <NameDialog
          name={data.name}
          join
          onSave={join}
          onClose={() => setJoining(false)}
        >
          <p>
            Other learners will see this name and your scores. The server saves
            completed lesson IDs to count points once. Your code and notes stay
            here.
          </p>
          <p>
            Earlier lessons count for all-time and DSA scores. Weekly XP starts
            when you join.
          </p>
        </NameDialog>
      )}
    </div>
  )
}
