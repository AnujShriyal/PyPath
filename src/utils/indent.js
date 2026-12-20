export const indent = '    '

export function tabEdit(code, start, end, outdent = false) {
  if (!outdent && start === end) {
    const caret = start + indent.length
    return { from: start, to: end, text: indent, start: caret, end: caret }
  }

  const from = code.slice(0, start).lastIndexOf('\n') + 1
  // A selection ending at column zero excludes that final line.
  const last = end > start && code[end - 1] === '\n' ? end - 1 : end
  const newline = code.indexOf('\n', last)
  const to = newline === -1 ? code.length : newline
  const lines = code.slice(from, to).split('\n')
  let offset = from
  let nextStart = start
  let nextEnd = end
  const text = lines
    .map((line, i) => {
      const changed = outdent ? line.replace(/^( {1,4}|\t)/, '') : indent + line
      const delta = changed.length - line.length
      if (i === 0) nextStart = Math.max(from, start + delta)
      nextEnd += Math.max(delta, offset - end)
      offset += line.length + 1
      return changed
    })
    .join('\n')
  return { from, to, text, start: nextStart, end: nextEnd }
}
