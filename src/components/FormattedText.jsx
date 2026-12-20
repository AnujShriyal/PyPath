export default function FormattedText({ children }) {
  return (
    <p>
      {children
        .split('|')
        .map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))}
    </p>
  )
}
