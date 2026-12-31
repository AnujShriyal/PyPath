// The server only needs lesson IDs. Load the data directly without the UI module.
const tracks = [
  require('../src/data/basics.json'),
  require('../src/data/essentials.json'),
  require('../src/data/dsa.json'),
  require('../src/data/interviews.json'),
  require('../src/data/projects.json'),
].map(track => {
  const lessons = track.units.flatMap(unit => unit.lessons)
  return { start: lessons[0].id, lessons }
})
module.exports = { tracks, lessons: tracks.flatMap(track => track.lessons) }
