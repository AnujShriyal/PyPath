import basics from './basics.json' with { type: 'json' }
import essentials from './essentials.json' with { type: 'json' }
import dsa from './dsa.json' with { type: 'json' }

import projects from './projects.json' with { type: 'json' }
import interviews from './interviews.json' with { type: 'json' }

function prepareChallenge({ params, body, cases, ...question }) {
  const signature = 'def solve(' + params + '):'
  const samples = cases.slice(0, 2).map(([args, value]) => ({
    call: 'solve(' + args.map((arg) => JSON.stringify(arg)).join(', ') + ')',
    answer:
      typeof value === 'boolean'
        ? value
          ? 'True'
          : 'False'
        : JSON.stringify(value),
  }))
  return {
    ...question,
    samples,
    caseCount: cases.length,
    scaffold: signature + '\n    ___',
    solution: signature + '\n' + body,
    rule: 'interview:' + JSON.stringify(cases),
    expected: samples[0].answer,
  }
}
function projectStep(project, lesson, index) {
  const { body, cases, signature, ...step } = lesson
  const target = signature.split('(')[0]
  const header = 'def ' + signature + ':'
  const [args, answer] = cases[0]
  return {
    ...step,
    project,
    step: index + 1,
    target,
    minutes: 10 + 5 * index,
    scaffold: header + '\n    ___',
    solution: header + '\n' + body,
    sample: target + '(' + args.map((x) => JSON.stringify(x)).join(', ') + ')',
    expected: typeof answer === 'string' ? answer : JSON.stringify(answer),
    caseCount: cases.length,
    rule: 'interview:' + JSON.stringify(cases),
  }
}
export const tracks = [basics, essentials, dsa, interviews, projects].map(
  (track) => {
    const lessons = track.units.flatMap((unit) =>
      unit.lessons.map((lesson, index) => ({
        ...(track === projects
          ? projectStep(unit, lesson, index)
          : lesson.cases
            ? prepareChallenge(lesson)
            : lesson),
        category: unit.title,
      })),
    )
    return { ...track, lessons, start: lessons[0].id }
  },
)
export const lessons = tracks.flatMap((track) => track.lessons)
export const trackFor = (id) => tracks.findLast((track) => id >= track.start)
export const number = (id) =>
  String(id - trackFor(id).start + 1).padStart(2, '0')
export const completed = (notes, track) =>
  track.lessons.filter((l) => notes[l.id]).length
export function nextLesson(notes, start) {
  return (
    lessons.find((l) => l.id >= start && !notes[l.id]) ??
    lessons.find((l) => !notes[l.id])
  )?.id
}
