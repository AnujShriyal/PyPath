const { sqlite } = require('./storage.cjs')
const { randomUUID } = require('node:crypto')
const { lessons, tracks } = require('../src/data/curriculum.js')
const total = lessons.length,
  dsa = tracks[2].start

module.exports = function scoreboard(
  filename = 'scores.sqlite',
  clock = Date.now,
) {
  const db = typeof filename === 'string' ? sqlite(filename) : filename
  const player = (token) =>
    db.get('SELECT name,listed FROM players WHERE token=?', token)
  const rank = `SELECT p.name, p.token = ? AS mine, count(s.lesson)*10 AS xp,
   sum(CASE WHEN s.lesson >= ? AND s.lesson < ? THEN 10 ELSE 0 END) AS dsa,
   sum(CASE WHEN s.earned >= ? THEN 10 ELSE 0 END) AS week
   FROM players p LEFT JOIN scores s ON p.token=s.player
   WHERE listed=1 GROUP BY p.token ORDER BY lower(p.name),p.token`
  return async function api(req, res, accountToken) {
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    function reply(status, data) {
      res.writeHead(status).end(JSON.stringify(data))
    }
    let token =
      accountToken ||
      req.headers.cookie?.match(
        /(?:^|;\s*)pypath=([a-f0-9-]{36})(?:;|$)/,
      )?.[1] ||
      ''
    try {
      if (req.method === 'POST') {
        if (
          req.headers['content-type'] !== 'application/json' ||
          (req.headers['sec-fetch-site'] &&
            req.headers['sec-fetch-site'] !== 'same-origin')
        )
          return reply(403, {})
        let raw = ''
        if (req.body !== undefined) raw = JSON.stringify(req.body)
        else {
          req.setEncoding('utf8')
          for await (const chunk of req) {
            raw += chunk
            if (raw.length > 4096) return reply(413, {})
          }
        }
        if (raw.length > 4096) return reply(413, {})
        const { action, name, ids } = JSON.parse(raw)
        const old = await player(token)
        if (action === 'leave') {
          await db.run('UPDATE players SET listed=0 WHERE token=?', token)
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
          if (!old && !accountToken) {
            token = randomUUID()
            res.setHeader(
              'Set-Cookie',
              'pypath=' +
                token +
                '; Path=/api; HttpOnly; SameSite=Strict; Max-Age=31536000',
            )
          }
          const queries = [
            [
              'INSERT INTO players(token,name,listed) VALUES (?,?,1) ON CONFLICT(token) DO UPDATE SET name=excluded.name, listed=1',
              token,
              name.trim(),
            ],
          ]
          if (ids.length)
            queries.push([
              'INSERT INTO scores(player,lesson,earned) VALUES ' +
                ids.map(() => '(?,?,?)').join(',') +
                ' ON CONFLICT(player,lesson) DO NOTHING',
              ...ids.flatMap((id) => [token, id, old?.listed ? clock() : null]),
            ])
          await db.batch(queries)
        }
      } else if (req.method !== 'GET') return reply(405, {})
      const monday = new Date(clock())
      monday.setUTCHours(0, 0, 0, 0)
      monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7))
      reply(200, {
        joined: !!(await player(token))?.listed,
        rows: (
          await db.all(rank, token, dsa, tracks[4].start, monday.getTime())
        ).map((r) => ({
          ...r,
          xp: Number(r.xp),
          dsa: Number(r.dsa),
          week: Number(r.week),
        })),
      })
    } catch (err) {
      reply(err instanceof SyntaxError ? 400 : 500, {})
    }
  }
}
