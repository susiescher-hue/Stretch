export const CHECKS_KEY = 'susie-stretch-checks-v1'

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
