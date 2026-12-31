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
      script.onload = () => {
        const id = window.google?.accounts?.id
        if (!id) return reject()
        id.initialize({
          client_id: clientId,
          callback: (response) => receive?.(response.credential),
        })
        resolve(id)
      }
      script.onerror = () => {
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
    receive = async (credential) => {
      setBusy(true)
      setError('')
      try {
        const guest = copy.current?.checked ? data : undefined
        const result = await post('google', null, {
          credential,
          guest: browserOnly ? undefined : guest,
        })
        if (result.localId) signInLocally(result, guest)
        refreshSession()
      } catch {
        setBusy(false)
        setError('Sign-in failed. Please try again or continue as a guest.')
      }
    }
    googleButton(clientId)
      .then((id) => {
        if (active)
          id.renderButton(slot.current, {
            theme: 'outline',
            size: 'large',
            text: 'signin_with',
            shape: 'pill',
          })
      })
      .catch(() =>
        setError(
          'Google could not load. Check your connection and reopen this window.',
        ),
      )
    return () => {
      active = false
      receive = null
    }
  }, [clientId, account, data, browserOnly])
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
          <div ref={slot} hidden={busy} />
          {busy && <p role="status">Signing in…</p>}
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
    </section>
  )
}
