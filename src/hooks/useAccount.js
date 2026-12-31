import { useEffect, useRef, useState } from 'react'
import { persist } from '../utils/progress'

const localSession = 'pypath-browser-session'
export function signInLocally({ localId, expires }, guest) {
  const key = 'pypath-local-' + localId
  if (!localStorage.getItem(key)) {
    localStorage.setItem(
      key,
      JSON.stringify(
        guest ?? {
          name: 'Learner',
          current: 0,
          days: [],
          drafts: {},
          notes: {},
        },
      ),
    )
  }
  localStorage.setItem(localSession, JSON.stringify({ key, expires }))
}
export function signOutLocally() {
  localStorage.removeItem(localSession)
}

export function refreshSession() {
  if (!window.BroadcastChannel) return location.reload()
  const channel = new BroadcastChannel('pypath-session')
  channel.postMessage('changed')
  channel.close()
  location.reload()
}

export async function post(path, id, body) {
  const response = await fetch('/api/' + path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-PyPath-Request': '1',
      'X-PyPath-Account': id || '',
    },
    body: JSON.stringify(body),
  })
  if (!response.ok) throw new Error(String(response.status))
  return response.json()
}

export function useAccount() {
  const [session, setSession] = useState(null)
  useEffect(() => {
    const channel =
      window.BroadcastChannel && new BroadcastChannel('pypath-session')
    if (channel) channel.onmessage = () => location.reload()
    fetch('/api/account', {
      cache: 'no-store',
      signal: AbortSignal.timeout(12000),
    })
      .then((res) => {
        if (!res.ok) throw Error()
        return res.json()
      })
      .then((session) => {
        if (session.browserOnly) {
          const local = JSON.parse(localStorage.getItem(localSession))
          if (local?.expires > Date.now()) {
            session.account = {
              localKey: local.key,
              data: JSON.parse(localStorage.getItem(local.key)),
            }
          }
        }
        return session
      })
      .then(setSession)
      .catch(() => setSession({}))
    return () => channel?.close()
  }, [])
  return session
}

export function useSave(data, account) {
  const [failure, setFailure] = useState(null)
  const [saved, setSaved] = useState(account?.data)
  const revision = useRef(account?.revision)
  const pending = useRef(false)
  const dirty = !!account && !account.localKey && saved !== data
  useEffect(() => {
    if (!account) return persist(data)
    if (account.localKey)
      return localStorage.setItem(account.localKey, JSON.stringify(data))
    if (!dirty || pending.current || failure?.data === data) return
    async function save() {
      pending.current = true
      try {
        await post('progress', account.id, { data, revision: revision.current })
        revision.current++
        setSaved(data)
        setFailure(null)
      } catch (e) {
        setFailure({
          data,
          message:
            e.message === '409'
              ? 'Another tab or device saved changes. Copy your edits before reloading.'
              : e.message === '401'
                ? 'Your session changed. Copy your edits before signing in again.'
                : e.message === '413'
                  ? 'Your notebook is too large. Shorten your drafts and try again.'
                  : 'Could not sync your changes. Check your connection and retry.',
        })
      } finally {
        pending.current = false
      }
    }
    const timer = setTimeout(save, 350)
    return () => clearTimeout(timer)
  }, [account, data, dirty, saved, failure])
  useEffect(() => {
    if (!dirty) return
    const warn = (e) => {
      e.preventDefault()
      e.returnValue = true
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  return { dirty, error: failure?.message, retry: () => setFailure(null) }
}
