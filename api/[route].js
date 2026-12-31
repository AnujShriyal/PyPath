let handler

export default async function api(req, res) {
  try {
    if (!handler) {
      const { default: createApi } = await import('../server/api.cjs')
      const { default: storage } = await import('../server/storage.cjs')
      const url = process.env.DATABASE_URL || process.env.POSTGRES_URL
      handler = createApi({ db: url ? storage.postgres(url) : null })
    }
    await handler(req, res)
  } catch (error) {
    console.error('PyPath API startup', error.name, error.code)
    if (!res.headersSent) {
      res.setHeader('Cache-Control', 'no-store')
      res.status(503).json({ error: 'Account service unavailable' })
    }
  }
}
