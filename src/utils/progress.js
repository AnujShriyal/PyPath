import { lessons, tracks, completed } from '../data/curriculum.js'
const key = 'pypath-v1'
export const load = () =>
  JSON.parse(localStorage.getItem(key) || 'null') ?? {
    name: 'Learner',
    current: 0,
    days: [],
    drafts: {},
    notes: {},
  }
export const persist = (data) => localStorage.setItem(key, JSON.stringify(data))
export const count = (data) => Object.keys(data.notes).length
export const xp = (data) => count(data) * 10
function day(offset = 0) {
  const d = new Date()
  d.setDate(d.getDate() - offset)
  return d.toDateString()
}
export function streak(days) {
  let n = 0,
    offset = days.includes(day()) ? 0 : 1
  while (days.includes(day(n + offset))) n++
  return n
}
export function saveSolution(data, id, code, output) {
  const days = [...new Set([...data.days, day()])]
  return {
    ...data,
    days,
    longest: Math.max(data.longest || 0, streak(days)),
    notes: { ...data.notes, [id]: { ...data.notes[id], code, output } },
  }
}
export function badges(data) {
  const [basics, essentials, dsa] = tracks.map((t) => completed(data.notes, t))
  return [
    ['sprout', 'First steps', 'Finish your first lesson', count(data), 1],
    [
      'flame',
      'On a roll',
      'Practice 3 days in a row',
      Math.max(data.longest || 0, streak(data.days)),
      3,
    ],
    [
      'code-xml',
      'Python pro',
      'Finish Python Basics',
      basics,
      tracks[0].lessons.length,
    ],
    [
      'braces',
      'Beyond basics',
      'Finish Essentials',
      essentials,
      tracks[1].lessons.length,
    ],
    [
      'rocket',
      'Builder',
      'Finish a guided project',
      tracks[4].units.filter((u) => u.lessons.every((l) => data.notes[l.id]))
        .length,
      1,
    ],
    ['network', 'Problem solver', 'Solve 5 DSA lessons', dsa, 5],
    [
      'trophy',
      'Path complete',
      'Finish every lesson',
      count(data),
      lessons.length,
    ],
  ].map(([symbol, title, description, value, goal]) => ({
    symbol,
    title,
    description,
    value,
    goal,
    won: value >= goal,
  }))
}
