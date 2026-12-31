const { DatabaseSync } = require('node:sqlite')
const { randomUUID } = require('node:crypto')
const { lessons, tracks } = require('../src/data/curriculum.js')
const total = lessons.length,
  dsa = tracks[2].start

module.exports = function scoreboard(
  filename = 'scores.sqlite',
  clock = Date.now,
) {
  const db = new DatabaseSync(filename)
  db.exec(`CREATE TABLE IF NOT EXISTS players (
   token TEXT PRIMARY KEY, name TEXT NOT NULL, listed INTEGER NOT NULL
 );
 CREATE TABLE IF NOT EXISTS scores (
   player TEXT NOT NULL REFERENCES players(token), lesson INTEGER NOT NULL,
   earned INTEGER, PRIMARY KEY(player,lesson)
 );`)
  const player = db.prepare('SELECT name,listed FROM players WHERE token=?')
  const add = db.prepare('INSERT OR IGNORE INTO scores VALUES (?,?,?)')
  const rank =
    db.prepare(`SELECT p.name, p.token = ? AS mine, count(s.lesson)*10 AS xp,
   sum(CASE WHEN s.lesson >= ? AND s.lesson < ? THEN 10 ELSE 0 END) AS dsa,
   sum(CASE WHEN s.earned >= ? THEN 10 ELSE 0 END) AS week
   FROM players p LEFT JOIN scores s ON p.token=s.player
   WHERE listed=1 GROUP BY p.token ORDER BY p.name COLLATE NOCASE, p.rowid`)
  return async function api(req, res) {
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    function reply(status, data) {
      res.writeHead(status).end(JSON.stringify(data))
    }
    let token =
      req.headers.cookie?.match(
        /(?:^|;\s*)pypath=([a-f0-9-]{36})(?:;|$)/,
      )?.[1] || ''
    try {
      if (req.method === 'POST') {
        if (
          req.headers['content-type'] !== 'application/json' ||
          (req.headers['sec-fetch-site'] &&
            req.headers['sec-fetch-site'] !== 'same-origin')
        )
          return reply(403, {})
        let raw = ''
        req.setEncoding('utf8')
        for await (const chunk of req) {
          raw += chunk
          if (raw.length > 4096) return reply(413, {})
        }
        const { action, name, ids } = JSON.parse(raw)
        const old = player.get(token)
        if (action === 'leave') {
          db.prepare('UPDATE players SET listed=0 WHERE token=?').run(token)
        } else {
          if (
            !['join', 'sync'].includes(action) ||
            typeof name !== 'string' ||
            !name.trim() ||
            name.length > 32 ||
            !Array.isArray(ids) ||
            ids.length > total ||
            ids.some((id) => !Number.isInteger(id) || id < 0 || id >= total)
          )
            return reply(400, {})
          if (action === 'sync' && !old?.listed) return reply(409, {})
          if (!old) {
            token = randomUUID()
            res.setHeader(
              'Set-Cookie',
              'pypath=' +
                token +
                '; Path=/api; HttpOnly; SameSite=Strict; Max-Age=31536000',
            )
          }
          db.exec('BEGIN')
          try {
            db.prepare(
              'INSERT OR REPLACE INTO players(token,name,listed) VALUES (?,?,1) ON CONFLICT(token) DO UPDATE SET name=excluded.name, listed=1',
            ).run(token, name.trim())
            for (const id of ids)
              add.run(token, id, old?.listed ? clock() : null)
            db.exec('COMMIT')
          } catch (err) {
            db.exec('ROLLBACK')
            throw err
          }
        }
      } else if (req.method !== 'GET') return reply(405, {})
      const monday = new Date(clock())
      monday.setUTCHours(0, 0, 0, 0)
      monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7))
      reply(200, {
        joined: !!player.get(token)?.listed,
        rows: rank.all(token, dsa, tracks[4].start, monday.getTime()),
      })
    } catch (err) {
      reply(err instanceof SyntaxError ? 400 : 500, {})
    }
  }
}
