const schema = `
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY, subject TEXT UNIQUE NOT NULL, progress TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS sessions (
  sid TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES accounts(id), expires BIGINT NOT NULL
);
CREATE TABLE IF NOT EXISTS players (
  token TEXT PRIMARY KEY, name TEXT NOT NULL, listed INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS scores (
  player TEXT NOT NULL REFERENCES players(token), lesson INTEGER NOT NULL,
  earned BIGINT, PRIMARY KEY(player,lesson)
);`

function sqlite(filename) {
  const { DatabaseSync } = require('node:sqlite')
  const db = new DatabaseSync(filename)
  db.exec(schema)
  return {
    get: (sql, ...args) => db.prepare(sql).get(...args),
    all: (sql, ...args) => db.prepare(sql).all(...args),
    run: (sql, ...args) => db.prepare(sql).run(...args).changes,
    batch(queries) {
      db.exec('BEGIN')
      try {
        for (const args of queries) this.run(...args)
        db.exec('COMMIT')
      } catch (error) {
        db.exec('ROLLBACK')
        throw error
      }
    },
  }
}

function postgres(connectionString) {
  const { Pool } = require('pg')
  const pool = new Pool({
    connectionString,
    max: 3,
    connectionTimeoutMillis: 8000,
    idleTimeoutMillis: 5000,
  })
  let setup
  async function ready() {
    if (!setup)
      setup = pool.query(schema).catch((error) => {
        setup = null
        throw error
      })
    await setup
  }
  async function query(client, sql, ...args) {
    let index = 0
    return client.query(
      sql.replaceAll('?', () => '$' + ++index),
      args,
    )
  }
  return {
    async get(...args) {
      return (await this.all(...args))[0]
    },
    async all(...args) {
      await ready()
      return (await query(pool, ...args)).rows
    },
    async run(...args) {
      await ready()
      return (await query(pool, ...args)).rowCount
    },
    async batch(queries) {
      await ready()
      const client = await pool.connect()
      try {
        await client.query('BEGIN')
        for (const args of queries) await query(client, ...args)
        await client.query('COMMIT')
      } catch (error) {
        await client.query('ROLLBACK')
        throw error
      } finally {
        client.release()
      }
    },
  }
}

module.exports = { sqlite, postgres }
