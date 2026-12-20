const http = require('node:http')
const fs = require('node:fs')
const scoreboard=require('./scores.cjs')()
const types = {html:'text/html',css:'text/css',js:'text/javascript',wasm:'application/wasm',woff2:'font/woff2',svg:'image/svg+xml',json:'application/json'}
http.createServer((req,res)=>{
  const url = req.url.split('?')[0]
  if(url==='/api/scores')return scoreboard(req,res)
  const file = url==='/'?'index.html':url.slice(1)
  if (!/^(index.html|style.css|[a-z]+\.(js|svg)|node_modules\/(pyodide|lucide|@fontsource-variable)\/[a-zA-Z0-9_./-]+)$/.test(file) || file.includes('..') || !fs.statSync(file,{throwIfNoEntry:false})?.isFile()) {
    res.writeHead(404).end()
    return
  }
  res.setHeader('Content-Type', types[file.split('.').pop()] || 'application/octet-stream')
  fs.createReadStream(file).pipe(res)
}).listen(5317,'127.0.0.1',()=>console.log('PyPath running at http://127.0.0.1:5317'))

