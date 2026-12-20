import { useRef, useEffect } from 'react'
import { X } from 'lucide-react'
export default function Dialog({ children, onClose }) {
  const ref = useRef(null)
  useEffect(() => {
    ref.current.showModal()
  }, [])
  return (
    <dialog ref={ref} onCancel={onClose}>
      <button id="close" aria-label="Close" onClick={onClose}>
        <X />
      </button>
      {children}
    </dialog>
  )
}
export function NameDialog({ name, join = false, children, onClose, onSave }) {
  return (
    <Dialog onClose={onClose}>
      <h2>{join ? 'Join leaderboard' : 'Learning profile'}</h2>
      {children}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onSave(e.currentTarget.elements.display.value.trim() || name)
          onClose()
        }}
      >
        <label>
          Display name
          <input name="display" defaultValue={name} maxLength={32} />
        </label>
        <button className="primary">
          {join ? 'Join and share scores' : 'Save'}
        </button>
      </form>
    </Dialog>
  )
}
