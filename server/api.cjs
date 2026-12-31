const { sqlite } = require('./storage.cjs')
const { randomUUID, createHash } = require('node:crypto')
const { OAuth2Client } = require('google-auth-library')
const { lessons } = require('../src/data/curriculum.js')
const createScores = require('./scores.cjs')

const lifetime = 7 * 86400
const record = (x) => x && typeof x === 'object' && !Array.isArray(x)
const lessonKey = (key) => String(Number(key)) === key && !!lessons[Number(key)]
function valid(data) {
  return (
    record(data) &&
    typeof data.name === 'string' &&
    data.name.trim() &&
    data.name.length <= 32 &&
    Number.isInteger(data.current) &&
    !!lessons[data.current] &&
    Array.isArray(data.days) &&
    data.days.every((d) => typeof d === 'string') &&
    (data.longest === undefined || Number.isSafeInteger(data.longest)) &&
    record(data.drafts) &&
    Object.entries(data.drafts).every(
      ([key, value]) =>
        (key === 'free' || lessonKey(key)) && typeof value === 'string',
    ) &&
    record(data.notes) &&
    Object.entries(data.notes).every(
      ([key, n]) =>
        lessonKey(key) &&
        record(n) &&
        typeof n.code === 'string' &&
        typeof n.output === 'string' &&
        (n.memo === undefined || typeof n.memo === 'string'),
    )
  )
}

module.exports = function createApi({
  filename = 'scores.sqlite',
  db = sqlite(filename),
  clientId = process.env.GOOGLE_CLIENT_ID ||
    '1031237061867-te5f4o7tjbbu6hmvckpupklaa23ujglq.apps.googleusercontent.com',
  google = new OAuth2Client(),
  clock = Date.now,
} = {}) {
  const scores = db && createScores(db, clock)
  const remove = (sid, now) =>
    db.run('DELETE FROM sessions WHERE sid=? OR expires<=?', sid, now)
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Content-Type', 'application/json')
    const reply = (status, data = {}) =>
      res.writeHead(status).end(JSON.stringify(data))
    const path = req.url.split('?')[0]
    const sid =
      req.headers.cookie?.match(
        /(?:^|;\s*)pypath_session=([a-f0-9-]{36})(?:;|$)/,
      )?.[1] || ''
    const cookie = (value) =>
      res.setHeader(
        'Set-Cookie',
        'pypath_session=' +
          value +
          '; Path=/api; HttpOnly; SameSite=Strict; Max-Age=' +
          (value ? lifetime : 0) +
          (req.socket.encrypted || req.headers.origin?.startsWith('https://')
            ? '; Secure'
            : ''),
      )
    try {
      const user =
        db &&
        sid &&
        (await db.get(
          'SELECT id, revision, progress FROM sessions JOIN accounts ON id=account WHERE sid=? AND expires>?',
          sid,
          clock(),
        ))

      if (path === '/api/account' && req.method === 'GET') {
        return reply(200, {
          clientId,
          browserOnly: !db,
          account: user
            ? {
                id: user.id,
                revision: user.revision,
                data: JSON.parse(user.progress),
              }
            : null,
        })
      }
      if (!db && path !== '/api/google') return reply(503)
      if ((req.headers['x-pypath-account'] || '') !== (user?.id || ''))
        return reply(401)
      if (path === '/api/scores')
        return scores(req, res, user && 'account:' + user.id)
      if (!['/api/google', '/api/logout', '/api/progress'].includes(path))
        return reply(404)
      if (req.method !== 'POST') return reply(405)
      if (
        req.headers['content-type'] !== 'application/json' ||
        req.headers['x-pypath-request'] !== '1' ||
        (req.headers['sec-fetch-site'] &&
          req.headers['sec-fetch-site'] !== 'same-origin')
      )
        return reply(403)
      if (path === '/api/logout') {
        await remove(sid, clock())
        cookie('')
        return reply(200)
      }
      let raw = ''
      if (req.body !== undefined) raw = JSON.stringify(req.body)
      else {
        req.setEncoding('utf8')
        for await (const chunk of req) {
          raw += chunk
          if (raw.length > 4000000) return reply(413)
        }
      }
      if (raw.length > 4000000) return reply(413)
      const body = JSON.parse(raw)
      if (!record(body)) return reply(400)
      if (path === '/api/google') {
        if (!clientId) return reply(503)
        if (user) return reply(409)
        if (
          typeof body.credential !== 'string' ||
          body.credential.length > 8192
        )
          return reply(400)
        let payload
        try {
          const ticket = await google.verifyIdToken({
            idToken: body.credential,
            audience: clientId,
          })
          payload = ticket.getPayload()
        } catch {
          return reply(401)
        }
        if (!payload?.sub) return reply(401)
        if (!db)
          return reply(200, {
            localId: createHash('sha256')
              .update(clientId + ':' + payload.sub)
              .digest('hex'),
            expires: payload.exp * 1000,
          })
        const initial = body.guest ?? {
          name: 'Learner',
          current: 0,
          days: [],
          drafts: {},
          notes: {},
        }
        if (!valid(initial)) return reply(400)
        const id = randomUUID()
        const next = randomUUID()
        await remove(sid, clock())
        await db.batch([
          [
            'INSERT INTO accounts(id,subject,progress) VALUES (?,?,?) ON CONFLICT(subject) DO NOTHING',
            id,
            payload.sub,
            JSON.stringify(initial),
          ],
          [
            'INSERT INTO sessions(sid,account,expires) SELECT ?,id,? FROM accounts WHERE subject=?',
            next,
            clock() + lifetime * 1000,
            payload.sub,
          ],
        ])
        cookie(next)
        return reply(200)
      }
      if (!user) return reply(401)
      if (!valid(body.data) || !Number.isSafeInteger(body.revision))
        return reply(400)
      const updated = await db.run(
        'UPDATE accounts SET progress=?,revision=revision+1 WHERE id=? AND revision=?',
        JSON.stringify(body.data),
        user.id,
        body.revision,
      )
      return reply(updated ? 200 : 409)
    } catch (error) {
      return reply(error instanceof SyntaxError ? 400 : 500)
    }
  }
}
