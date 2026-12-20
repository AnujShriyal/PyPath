import basics from './basics.json' with { type: 'json' }
import essentials from './essentials.json' with { type: 'json' }
import dsa from './dsa.json' with { type: 'json' }

export const tracks = [basics, essentials, dsa].map((track) => {
  const lessons = track.units.flatMap((unit) =>
    unit.lessons.map((lesson) => ({ ...lesson, category: unit.title })),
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
