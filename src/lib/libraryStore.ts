import { STRETCHES } from '../data/catalog'

export const PICKS_KEY = 'susie-stretch-picks-v1'
export const CHECKS_KEY = 'susie-stretch-checks-v1'

const knownIds = new Set(STRETCHES.map((stretch) => stretch.id))

export function loadPicks(): string[] {
  try {
    const raw = localStorage.getItem(PICKS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    const ids = parsed.filter((value): value is string => typeof value === 'string' && knownIds.has(value))
    return [...new Set(ids)]
  } catch {
    return []
  }
}

export function savePicks(ids: string[]): void {
  localStorage.setItem(PICKS_KEY, JSON.stringify(ids))
}

export function loadChecks(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(CHECKS_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    const checks: Record<string, boolean> = {}
    for (const [key, value] of Object.entries(parsed)) {
      if (value === true) checks[key] = true
    }
    return checks
  } catch {
    return {}
  }
}

export function saveChecks(checks: Record<string, boolean>): void {
  localStorage.setItem(CHECKS_KEY, JSON.stringify(checks))
}
