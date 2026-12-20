const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const read = file => fs.readFileSync(file,'utf8')
const lessons = vm.runInNewContext(read('lessons.js')+';'+read('courses.js')+';lessons')
const context = {importScripts(){},loadPyodide:()=>require('pyodide').loadPyodide(),postMessage(data){context.result=data}}
vm.runInNewContext(read('runner.js'),context)
async function test(){
 for(const [title,,,starter,expected,,rule,solution,example,display,why] of lessons){
   assert.ok(why && solution && example,title)
   await context.onmessage({data:{code:example}})
   assert.equal(context.result.output,display,title+JSON.stringify(context.result))
   await context.onmessage({data:{code:solution,rule}})
   assert.equal(context.result.valid,true,title+JSON.stringify(context.result))
   assert.equal(context.result.output,expected,title)
   await context.onmessage({data:{code:starter,rule}})
   assert.ok(!context.result.valid || context.result.output!==expected,title)
 }
 await context.onmessage({data:{code:'print('}})
 assert.match(context.result.error,/SyntaxError/)
 console.log('All '+lessons.length+' examples, exercises and syntax error handling passed.')
}
test()
