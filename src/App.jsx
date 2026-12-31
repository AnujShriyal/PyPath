import { useState, useEffect } from 'react'
import Header, { routes } from './components/Header'
import Home from './pages/Home'
import Learn from './pages/Learn'
import Notes from './pages/Notes'
import Leaderboard from './pages/Leaderboard'
import Editor from './components/Editor'
import Account from './components/Account'
import ThemePicker from './components/ThemePicker'
import { load } from './utils/progress'
import { useAccount, useSave } from './hooks/useAccount'
import { useScores } from './hooks/useScores'
import { lessons } from './data/curriculum'

export default function App() {
  const session = useAccount()
  if (session && new URLSearchParams(location.search).has('signin'))
    return <SignIn session={session} />
  return session ? (
    <Workspace session={session} />
  ) : (
    <main role="status">Loading PyPath…</main>
  )
}
function SignIn({ session }) {
  useEffect(() => {
    document.title = 'Sign in · PyPath'
  }, [])
  const [guest] = useState(load)
  return (
    <main className="signInPage">
      <article>
        <ThemePicker />
        <a className="brand" href="./">
          <img src="./images/duck.svg" alt="" />
          Py<span>Path</span>
        </a>
        {session.account ? (
          <>
            <h1>You’re signed in</h1>
            <p>
              Return to your original tab to keep learning. You can close this
              tab.
            </p>
            <a href="./">Go to PyPath</a>
          </>
        ) : (
          <>
            <h1>Sign in to PyPath</h1>
            <Account session={session} data={guest} />
            <a href="./">Continue as a guest</a>
          </>
        )}
      </article>
    </main>
  )
}
function Workspace({ session }) {
  const [data, setData] = useState(() => session.account?.data ?? load())
  const sync = useSave(data, session.account)
  const [hash, setHash] = useState(location.hash)
  const [, slug, num] = hash.split('/')
  const page = Object.hasOwn(routes, slug) ? slug : 'home'
  const id =
    page === 'learn' && lessons[Number(num) - 1]
      ? Number(num) - 1
      : data.current
  const scores = useScores(data, page, session.account?.id)
  useEffect(() => {
    const change = () => setHash(location.hash)
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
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
      <Header
        key={page}
        page={page}
        data={data}
        setData={setData}
        session={session}
        sync={sync}
      />
      {sync.error && (
        <div className="syncError" role="alert">
          {sync.error}
          <button onClick={sync.retry}>Retry</button>
        </div>
      )}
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
              Try your own Python code. Your draft is saved{' '}
              {session.account ? 'to your account' : 'in this browser'}.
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
