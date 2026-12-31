import createApi from '../server/api.cjs'
import storage from '../server/storage.cjs'

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL
const handler = createApi({ db: url ? storage.postgres(url) : null })

export default function api(req, res) {
  return handler(req, res)
}
