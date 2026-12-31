import { useState } from 'react'
import FormattedText from './FormattedText'

export default function QuickCheck({ check }) {
  const [open, setOpen] = useState(false)
  return (
    <section className="quick-check">
      <strong>Quick check</strong>
      <FormattedText>{check.question}</FormattedText>
      <details onToggle={(event) => setOpen(event.currentTarget.open)}>
        <summary>{open ? 'Hide explanation' : 'Show explanation'}</summary>
        <FormattedText>{check.answer}</FormattedText>
      </details>
    </section>
  )
}
