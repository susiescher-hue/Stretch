import { highlightParts } from '../lib/search'

export function Highlight({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return text
  const parts = highlightParts(text, query)
  return parts.map((part, index) =>
    part.match ? <mark key={index}>{part.text}</mark> : <span key={index}>{part.text}</span>,
  )
}
