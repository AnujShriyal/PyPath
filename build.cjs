const fs = require('node:fs')
const path = require('node:path')
const assets = [
 'index.html','app.js','lessons.js','courses.js','website.js','scores.js','style.css','runner.js','duck.svg','scene.svg','python.svg',
 'node_modules/lucide/dist/umd/lucide.min.js',
 ...['dm-sans','jetbrains-mono'].map(name=>'node_modules/@fontsource-variable/'+name+'/files/'+name+'-latin-wght-normal.woff2'),
 ...['pyodide.js','pyodide.asm.wasm','pyodide.asm.js','python_stdlib.zip','pyodide-lock.json'].map(name=>'node_modules/pyodide/'+name)
]
for (const src of assets){
 const dest=path.join('dist',src.replace('node_modules/','vendor/'))
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 if(!src.startsWith('node_modules/') && /\.(html|css|js)$/.test(src)){
  let content=fs.readFileSync(src,'utf8').replaceAll('node_modules/','vendor/')
  if(src==='runner.js')content=content.replace("'/vendor/pyodide/'","new URL('./vendor/pyodide/',self.location.href).href")
  fs.writeFileSync(dest,content)
 }else fs.copyFileSync(src,dest)
}
console.log('Static website built in dist/')
