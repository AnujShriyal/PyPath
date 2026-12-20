import basics from './basics.json' with { type: 'json' }
import essentials from './essentials.json' with { type: 'json' }
import dsa from './dsa.json' with { type: 'json' }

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
export const tracks = [basics, essentials, dsa, interviews].map((track) => {
  const lessons = track.units.flatMap((unit) =>
    unit.lessons.map((lesson) => ({
      ...(lesson.cases ? prepareChallenge(lesson) : lesson),
      category: unit.title,
    })),
  )
  return { ...track, lessons, start: lessons[0].id }
})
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
