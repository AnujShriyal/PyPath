import { useEffect, useRef, useState } from 'react'
import {
  post,
  refreshSession,
  signInLocally,
  signOutLocally,
} from '../hooks/useAccount'

let library
let receive
function googleButton(clientId) {
  if (!library)
    library = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://accounts.google.com/gsi/client'
      script.async = true
      const timeout = setTimeout(() => script.onerror(), 15000)
      script.onload = () => {
        clearTimeout(timeout)
        const id = window.google?.accounts?.id
        if (!id) return script.onerror()
        id.initialize({
          client_id: clientId,
          use_fedcm_for_button: true,
          callback: (response) => receive?.(response.credential),
        })
        resolve(id)
      }
      script.onerror = () => {
        clearTimeout(timeout)
        script.remove()
        library = null
        reject()
      }
      document.head.appendChild(script)
    })
  return library
}

export default function Account({ session, data, sync }) {
  const { account, clientId, browserOnly } = session
  const slot = useRef(null)
  const copy = useRef(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [clicked, setClicked] = useState(false)
  const [attempt, setAttempt] = useState(0)
  async function logout() {
    setBusy(true)
    try {
      if (browserOnly) signOutLocally()
      else await post('logout', account.id, {})
      refreshSession()
    } catch {
      setBusy(false)
      setError('Could not sign out. Check your connection and try again.')
    }
  }
  useEffect(() => {
    if (account || !clientId) return
    let active = true
    let observer
    setLoading(true)
    setError('')
    setClicked(false)
    receive = async (credential) => {
      setClicked(false)
      setBusy(true)
      setError('')
      try {
        const guest = copy.current?.checked ? data : undefined
        const result = await post('google', null, {
          credential,
          guest: browserOnly ? undefined : guest,
        })
        if (result.localId) signInLocally(result, guest)
        else {
          const check = await fetch('/api/account', { cache: 'no-store' })
          if (!check.ok) throw Error(String(check.status))
          if (!(await check.json()).account) throw Error('cookie')
        }
        refreshSession()
      } catch (err) {
        setBusy(false)
        setError(
          {
            cookie:
              'PyPath could not keep you signed in. Allow cookies for this site, then try again.',
            400: 'Could not read your sign-in details. Try again without copying guest work.',
            401: 'Google sign-in could not be verified. Refresh the page and choose your account again.',
            403: 'The sign-in request was blocked. Open PyPath directly in your browser and retry.',
            409: 'Your session changed. Reload PyPath to see your account.',
            413: 'Your guest notebook is too large to copy. Try signing in without copying it.',
            500: 'PyPath could not save your session. Please retry in a moment.',
            503: 'The account service is temporarily unavailable. Please try again shortly.',
          }[err.message] ||
            'Could not reach PyPath. Check your connection and try again.',
        )
      }
    }
    googleButton(clientId)
      .then((id) => {
        if (!active) return
        const host = slot.current
        let previousWidth = 0
        observer = new ResizeObserver(([entry]) => {
          const width = Math.min(400, Math.floor(entry.contentRect.width))
          if (!active || !width || width === previousWidth) return
          previousWidth = width
          host.replaceChildren()
          id.renderButton(host, {
            width,
            click_listener: () => setClicked(true),
            theme: 'outline',
            size: 'large',
            text: 'signin_with',
            shape: 'pill',
          })
          setLoading(false)
        })
        observer.observe(host)
      })
      .catch(
        () =>
          active &&
          setError(
            'Google could not load. Check your connection or content blocker.',
          ),
      )
    return () => {
      active = false
      observer?.disconnect()
      receive = null
    }
  }, [clientId, account, data, browserOnly, attempt])
  return (
    <section className="account">
      {account ? (
        <>
          <strong>Signed in with Google</strong>
          <p>
            {browserOnly
              ? 'Your work is saved only in this browser.'
              : sync.error ||
                (sync.dirty
                  ? 'Saving changes…'
                  : 'Your progress, drafts and notes are synced.')}
          </p>
          <button
            disabled={busy || (sync.dirty && !sync.error)}
            onClick={logout}
          >
            Sign out
          </button>
        </>
      ) : clientId ? (
        <>
          <strong>
            {browserOnly ? 'Sign in to PyPath' : 'Learn on any device'}
          </strong>
          <p>
            {browserOnly
              ? 'Your profile, notes and drafts stay on this browser. Cross-device sync is unavailable.'
              : 'Sign in to save your progress, code and notes to your PyPath account. Your guest work stays in this browser.'}
          </p>
          <label>
            <input type="checkbox" ref={copy} />
            Copy guest work if this is a new account
          </label>
          <div className="googleSignIn">
            <div ref={slot} className="googleSlot" hidden={busy} />
            {loading && !error && (
              <span role="status">Loading Google sign-in…</span>
            )}
            {busy && <span role="status">Signing in…</span>}
          </div>
          <p className="googleHelp" role="status">
            {clicked && !busy
              ? 'No window? Allow pop-ups for PyPath and try again.'
              : 'Choose your Google account to continue.'}
          </p>
          {['localhost', '127.0.0.1'].includes(location.hostname) && (
            <p>
              Local sign-in requires Google authorization for{' '}
              <code>{location.origin}</code>.{' '}
              <a
                href="https://py-path-beige.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open the live site
              </a>
            </p>
          )}
        </>
      ) : (
        <>
          <strong>Guest profile</strong>
          <p>
            Your work stays in this browser. Google sign-in is unavailable until
            the site owner connects a Google client ID.
          </p>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      {error && loading && !account && clientId && (
        <button onClick={() => setAttempt((n) => n + 1)}>
          Retry Google sign-in
        </button>
      )}
    </section>
  )
}
