import { lessons } from '../data/curriculum.js'

// Allow a learner to explore later steps before writing all the helpers.
export function helperCode(lesson, notes) {
  return lesson.project.lessons
    .slice(0, lesson.step - 1)
    .map(({ id }) => notes[id]?.code ?? lessons[id].solution)
    .join('\n\n')
}

export function program(project, notes) {
  const parts = project.lessons.map(({ id }) => notes[id].code)
  return [...parts, project.main].join('\n\n') + '\n'
}

// Supply form values to the same input() calls used by the downloadable file.
export function previewCode(source, values) {
  const answers = values.flatMap((v) => v.split('\n'))
  return (
    '_answers = iter(' +
    JSON.stringify([...answers, '']) +
    ')\ndef input(prompt=""):\n    return next(_answers)\n\n' +
    source
  )
}
