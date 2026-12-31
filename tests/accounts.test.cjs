const assert = require('node:assert/strict')
const http = require('node:http')
const createApi = require('../server/api.cjs')
const clientId = 'test.apps.googleusercontent.com'
let now = Date.now()
const google = {
  async verifyIdToken({ idToken, audience }) {
    assert.equal(audience, clientId)
    if (!['first', 'second'].includes(idToken)) throw Error()
    return { getPayload: () => ({ sub: idToken }) }
  },
}
const server = http.createServer(
  createApi({ filename: ':memory:', clientId, google, clock: () => now }),
)
server.listen(0, '127.0.0.1', async () => {
  try {
    function browser() {
      let cookie = '',
        id = ''
      return async (route, body, status = 200, headers = {}) => {
        const res = await fetch(
          'http://127.0.0.1:' + server.address().port + '/api/' + route,
          {
            method: body ? 'POST' : 'GET',
            headers: {
              cookie,
              'Content-Type': 'application/json',
              'X-PyPath-Request': '1',
              'X-PyPath-Account': id,
              ...headers,
            },
            body: JSON.stringify(body),
          },
        )
        assert.equal(res.status, status, route)
        const set = res.headers.get('set-cookie')
        if (set) {
          assert.match(set, /HttpOnly; SameSite=Strict/)
          cookie = set.split(';')[0]
        }
        const result = await res.json()
        if (route === 'account') id = result.account?.id || ''
        return result
      }
    }
    const a = browser(),
      b = browser()
    assert.deepEqual(await a('account'), {
      clientId,
      browserOnly: false,
      account: null,
    })
    const guest = {
      name: 'Sam',
      days: [],
      notes: {},
      current: 1,
      drafts: { free: 'print(1)' },
    }
    await a('google', { credential: 'first' }, 403, {
      'sec-fetch-site': 'cross-site',
    })
    await a('google', { credential: 'invalid' }, 401)
    await a('google', { credential: 'first', guest })
    const first = (await a('account')).account
    assert.deepEqual(first.data, guest)
    const data = {
      ...guest,
      notes: { 1: { code: 'print(1)', output: '1', memo: 'hello' } },
    }
    await a('progress', { data: { ...data, current: -1 }, revision: 0 }, 400)
    await a('progress', { data, revision: 0 })
    await a('progress', { data: guest, revision: 0 }, 409)
    await a('scores', { action: 'join', name: 'Sam', ids: [1] })
    await b('google', { credential: 'first', guest })
    assert.deepEqual((await b('account')).account.data, data)
    assert.equal((await b('scores')).joined, true)
    await a('logout', {})
    assert.equal((await a('account')).account, null)
    assert.equal((await a('scores')).joined, false)
    await a('progress', { data, revision: 1 }, 401)
    await a('google', { credential: 'second' })
    assert.deepEqual((await a('account')).account.data.notes, {})
    await a('progress', { data, revision: 1 }, 401, {
      'X-PyPath-Account': first.id,
    })
    assert.equal((await a('scores')).rows[0].mine, 0)
    now += 8 * 86400000
    assert.equal((await b('account')).account, null)
    console.log(
      'Google account, progress and session tests passed with a mock verifier',
    )
  } finally {
    server.close()
  }
})
