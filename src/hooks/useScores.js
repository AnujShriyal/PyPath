import { useState, useRef, useCallback, useEffect } from 'react'
import { count } from '../utils/progress'

async function request(action, data, accountId) {
  const headers = { 'X-PyPath-Account': accountId || '' }
  const response = await fetch(
    'api/scores',
    action
      ? {
          method: 'POST',
          headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify(
            action === 'leave'
              ? { action }
              : {
                  action,
                  name: data.name,
                  ids: Object.keys(data.notes).map(Number),
                },
          ),
        }
      : { cache: 'no-store', headers },
  )
  if (!response.ok) throw Error()
  const board = await response.json()
  if (!Array.isArray(board.rows)) throw Error()
  return board
}
export function useScores(data, page, accountId) {
  const [board, setBoard] = useState(null)
  const [error, setError] = useState(false)
  const queue = useRef(Promise.resolve())
  const latest = useRef(data)
  latest.current = data
  const update = useCallback(
    (action, name) => {
      queue.current = queue.current
        .then(async () => {
          const profile = latest.current
          let result = await request(
            action,
            name ? { ...profile, name } : profile,
            accountId,
          )
          const mine = result.rows.find((row) => row.mine)
          if (
            !action &&
            result.joined &&
            mine &&
            (mine.xp < count(profile) * 10 || mine.name !== profile.name)
          ) {
            result = await request('sync', profile, accountId)
          }
          setBoard(result)
          setError(false)
        })
        .catch(() => setError(true))
    },
    [accountId],
  )
  const total = count(data)
  useEffect(() => {
    update()
  }, [update, total, data.name, page === 'leaderboard'])
  return { board, error, update }
}
