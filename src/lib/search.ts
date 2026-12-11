/** Lowercase and straighten apostrophes without changing string length. */
export function foldChars(value: string): string {
  return value.toLowerCase().replace(/[’‘]/g, "'")
}

export function fold(value: string): string {
  return foldChars(value).replace(/\s+/g, ' ').trim()
}

export function queryTokens(query: string): string[] {
  return fold(query).split(' ').filter(Boolean)
}

export function matchesQuery(haystack: string, query: string): boolean {
  const tokens = queryTokens(query)
  if (tokens.length === 0) return true
  return tokens.every((token) => haystack.includes(token))
}

export function highlightParts(text: string, query: string): { text: string; match: boolean }[] {
  const tokens = queryTokens(query)
  if (tokens.length === 0 || text.length === 0) return [{ text, match: false }]

  const folded = foldChars(text)
  const marks = Array.from({ length: text.length }, () => false)
  for (const token of tokens) {
    let from = 0
    while (from < folded.length) {
      const at = folded.indexOf(token, from)
      if (at < 0) break
      for (let index = at; index < at + token.length && index < marks.length; index += 1) {
        marks[index] = true
      }
      from = at + Math.max(token.length, 1)
    }
  }

  const parts: { text: string; match: boolean }[] = []
  let index = 0
  while (index < text.length) {
    const match = marks[index]
    let end = index + 1
    while (end < text.length && marks[end] === match) end += 1
    parts.push({ text: text.slice(index, end), match })
    index = end
  }
  return parts
}
