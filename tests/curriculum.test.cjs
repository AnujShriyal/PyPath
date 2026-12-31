const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const read = (file) => fs.readFileSync(file, 'utf8')
const { helperCode, program, previewCode } = require('../src/utils/projects.js')
const { lessons, tracks } = require('../src/data/curriculum.js')
assert.deepEqual(
  lessons.map((l) => l.id),
  Array.from(lessons.keys()),
)
const context = {
  URL,
  self: { location: { href: 'http://localhost/workers/python.js' } },
  importScripts() {},
  loadPyodide: () => require('pyodide').loadPyodide(),
  postMessage(data) {
    context.result = data
  },
}
vm.runInNewContext(read('public/workers/python.js'), context)
async function test() {
  for (const {
    title,
    context: explanation,
    check,
    target,
    project,
    id,
    samples,
    scaffold: starter,
    expected,
    rule,
    solution,
    example,
    result: display,
    why,
  } of lessons) {
    for (const text of [explanation, check.question, check.answer]) {
      assert.ok(text?.trim(), title)
      assert.equal(text.split('|').length % 2, 1, title)
    }
    if (samples) {
      for (const { call, answer } of samples) {
        const code =
          solution +
          '\nimport json\nv = ' +
          call +
          '\nprint(v if type(v) is bool else json.dumps(v,separators=(",",":")))'
        await context.onmessage({ data: { code } })
        assert.equal(context.result.output, answer, title)
      }
      await context.onmessage({
        data: { code: 'def solve(*args): return ' + samples[0].answer, rule },
      })
      assert.equal(
        context.result.valid,
        false,
        title + ' must reject hardcoded sample answers',
      )
    } else {
      assert.ok(why && solution && example, title)
      await context.onmessage({ data: { code: example } })
      assert.equal(
        context.result.output,
        display,
        title + JSON.stringify(context.result),
      )
    }
    const helpers = project ? helperCode(lessons[id], {}) : ''
    await context.onmessage({ data: { code: solution, rule, target, helpers } })
    assert.equal(
      context.result.valid,
      true,
      title + JSON.stringify(context.result),
    )
    assert.equal(context.result.output, expected, title)
    await context.onmessage({ data: { code: starter, rule, target, helpers } })
    assert.ok(
      !context.result.valid || context.result.output !== expected,
      title,
    )
  }
  for (const project of tracks[4].units) {
    const notes = Object.fromEntries(
      project.lessons.map(({ id }) => [id, { code: lessons[id].solution }]),
    )
    const source = program(project, notes)
    const code = previewCode(
      source,
      project.fields.map((f) => f[1]),
    )
    await context.onmessage({ data: { code } })
    assert.ok(
      context.result.output?.endsWith(project.preview),
      JSON.stringify(context.result),
    )
  }
  await context.onmessage({ data: { code: 'print(' } })
  assert.match(context.result.error, /SyntaxError/)
  console.log(
    'All ' +
      lessons.length +
      ' examples, exercises and syntax error handling passed.',
  )
}
test()
