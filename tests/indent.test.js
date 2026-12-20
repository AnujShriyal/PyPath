import assert from 'node:assert/strict'
import { tabEdit } from '../src/utils/indent.js'

function apply(code, start, end, reverse = false) {
  const edit = tabEdit(code, start, end, reverse)
  return [
    code.slice(0, edit.from) + edit.text + code.slice(edit.to),
    edit.start,
    edit.end,
  ]
}

assert.deepEqual(apply('', 0, 0), ['    ', 4, 4])
assert.deepEqual(apply('ab', 1, 1), ['a    b', 5, 5])
assert.deepEqual(apply('    x', 0, 0, true), ['x', 0, 0])
assert.deepEqual(apply('    x', 2, 2, true), ['x', 0, 0])
assert.deepEqual(apply('x', 1, 1, true), ['x', 1, 1])
assert.deepEqual(apply('x\n    y', 2, 6, true), ['x\ny', 2, 2])
assert.deepEqual(apply('a\nb\nc', 0, 4), ['    a\n    b\nc', 4, 12])
assert.deepEqual(apply('  a\n\tb\n    c', 0, 10, true), ['a\nb\nc', 0, 4])
const selection = ['abc\n\ndef', 1, 7]
assert.deepEqual(apply(...apply(...selection), true), selection)
console.log('Editor indentation tests passed')
