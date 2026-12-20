import { useState, useEffect } from 'react'
import Header, { routes } from './components/Header'
import Home from './pages/Home'
import Learn from './pages/Learn'
import Notes from './pages/Notes'
import Leaderboard from './pages/Leaderboard'
import Editor from './components/Editor'
import { load, persist } from './utils/progress'
import { useScores } from './hooks/useScores'
import { lessons } from './data/curriculum'

export default function App() {
  const [data, setData] = useState(load)
  const [hash, setHash] = useState(location.hash)
  const [, slug, num] = hash.split('/')
  const page = Object.hasOwn(routes, slug) ? slug : 'home'
  const id =
    page === 'learn' && lessons[Number(num) - 1]
      ? Number(num) - 1
      : data.current
  const scores = useScores(data, page)
  useEffect(() => {
    const change = () => setHash(location.hash)
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  useEffect(() => {
    persist(data)
  }, [data])
  useEffect(() => {
    if (page === 'learn')
      setData((prev) => (prev.current === id ? prev : { ...prev, current: id }))
    document.title =
      (page === 'learn'
        ? lessons[id].title
        : page === 'home'
          ? 'Learn Python & DSA'
          : routes[page][0]) + ' · PyPath'
    window.scrollTo(0, 0)
  }, [page, id])
  return (
    <>
      <Header key={page} page={page} data={data} setData={setData} />
      <main>
        {page === 'home' && <Home data={data} />}
        {page === 'learn' && (
          <Learn key={id} lesson={lessons[id]} data={data} setData={setData} />
        )}
        {page === 'notes' && <Notes data={data} setData={setData} />}
        {page === 'playground' && (
          <article className="single playground">
            <h1>Playground</h1>
            <p>
              Try your own Python code. Your draft is saved in this browser.
            </p>
            <Editor data={data} setData={setData} />
          </article>
        )}
        {page === 'leaderboard' && (
          <Leaderboard data={data} setData={setData} scores={scores} />
        )}
      </main>
    </>
  )
}
