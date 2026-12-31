const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
if (fs.existsSync('.env')) process.loadEnvFile()
const api = require('./api.cjs')()
const root = path.resolve(__dirname, '../dist')
const types = {
  html: 'text/html',
  css: 'text/css',
  js: 'text/javascript',
  wasm: 'application/wasm',
  woff2: 'font/woff2',
  svg: 'image/svg+xml',
  json: 'application/json',
}
http
  .createServer((req, res) => {
    const url = req.url.split('?')[0]
    if (url.startsWith('/api/')) return api(req, res)
    const file = url === '/' ? 'index.html' : url.slice(1)
    const target = path.join(root, file)
    if (
      !/^[\w./-]+$/.test(file) ||
      file.includes('..') ||
      !fs.statSync(target, { throwIfNoEntry: false })?.isFile()
    )
      return res.writeHead(404).end()
    res.setHeader(
      'Content-Type',
      types[path.extname(file).slice(1)] || 'application/octet-stream',
    )
    fs.createReadStream(target).pipe(res)
  })
  .listen(5317, '127.0.0.1', () =>
    console.log('PyPath running at http://127.0.0.1:5317'),
  )
