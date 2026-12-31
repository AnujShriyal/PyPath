const assert = require('node:assert/strict')
const { Readable } = require('node:stream')
let time = Date.UTC(2026, 11, 20)
const api = require('../server/scores.cjs')(':memory:', () => time)
function client(name) {
  let cookie = ''
  return async (action, ids = [], expected = 200) => {
    const req = Readable.from([JSON.stringify({ action, ids, name })])
    req.method = action ? 'POST' : 'GET'
    req.headers = { cookie, 'content-type': 'application/json' }
    let result
    const res = {
      setHeader(k, v) {
        if (k === 'Set-Cookie') cookie = v.split(';')[0]
      },
      writeHead(code) {
        assert.equal(code, expected)
        return this
      },
      end(data) {
        result = JSON.parse(data)
      },
    }
    await api(req, res)
    return result
  }
}
async function test() {
  const a = client('Alex'),
    b = client('Bea')
  assert.equal((await a()).rows.length, 0)
  const first = await a('join', [0])
  assert.equal(first.rows[0].week, 0)
  await b('join', [1, 2])
  const next = await a('sync', [0, 0, 26, 26])
  assert.deepEqual(next.rows, [
    { name: 'Alex', xp: 20, week: 10, dsa: 10, mine: 1 },
    { name: 'Bea', xp: 20, week: 0, dsa: 0, mine: 0 },
  ])
  await a('sync', [require('../src/data/curriculum.js').lessons.length], 400)
  assert.equal((await a('sync', [51, 62])).rows[0].dsa, 30)
  const project = (await a('sync', [63, 71])).rows[0]
  assert.equal(project.dsa, 30)
  assert.equal(project.xp, 60)
  time += 86400000
  assert.equal((await a('sync', [26])).rows[0].week, 0)
  await b('leave')
  assert.equal((await a()).rows.length, 1)
  await b('sync', [1], 409)
  assert.equal((await b('join', [2])).rows[1].xp, 20)
  console.log('Leaderboard tests passed')
}
test()
