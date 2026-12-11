import type { CategoryId, Timing } from '../data/types'

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'hips', label: 'Hips' },
  { id: 'hamstrings', label: 'Hamstrings' },
  { id: 'back', label: 'Back & Spine' },
  { id: 'glutes', label: 'Glutes' },
  { id: 'shoulders', label: 'Shoulders' },
  { id: 'quads', label: 'Quads' },
  { id: 'core', label: 'Core' },
  { id: 'warmup', label: 'Warmup' },
  { id: 'evening', label: 'Evening' },
  { id: 'quick', label: 'Quick (5–7 min)' },
]

const CONTEXT = new Set<CategoryId>(['warmup', 'evening', 'quick'])

export function categoryLabel(id: CategoryId): string {
  return CATEGORIES.find((category) => category.id === id)?.label ?? id
}

export function orderedCategories(ids: CategoryId[]): CategoryId[] {
  const selected = new Set(ids)
  return CATEGORIES.map((category) => category.id).filter((id) => selected.has(id))
}

export function focusCategories(ids: CategoryId[]): CategoryId[] {
  const body = orderedCategories(ids).filter((id) => !CONTEXT.has(id))
  return body.length > 0 ? body : orderedCategories(ids)
}

export function primaryCategory(ids: CategoryId[]): CategoryId | null {
  return focusCategories(ids)[0] ?? null
}

export function formatSeconds(seconds: number): string {
  if (seconds % 60 === 0) {
    const minutes = seconds / 60
    return minutes === 1 ? '1 min' : `${minutes} min`
  }
  if (seconds > 60) {
    const minutes = Math.floor(seconds / 60)
    const rest = seconds % 60
    return `${minutes} min ${rest}s`
  }
  return `${seconds}s`
}

/** Short hold or rep line, e.g. "1 min", "10 reps", "30s each side". */
export function timingLabel(timing: Timing): string {
  const rounds = timing.rounds ?? 1
  const rest = timing.restSeconds ?? 0
  if (timing.repsLabel && rounds > 1 && timing.bilateral) {
    return `${timing.repsLabel} each side × ${rounds}`
  }
  if (timing.repsLabel && rounds > 1) return `${timing.repsLabel} × ${rounds}`
  if (timing.repsLabel) return timing.repsLabel
  if (rest > 0 && rounds > 1) {
    const base = `${timing.seconds}s hold / ${rest}s rest × ${rounds}`
    return timing.bilateral ? `${base} each side` : base
  }
  if (rounds > 1) {
    const base = `${formatSeconds(timing.seconds)} × ${rounds}`
    return timing.bilateral ? `${base} each side` : base
  }
  if (timing.bilateral) return `${formatSeconds(timing.seconds)} each side`
  return formatSeconds(timing.seconds)
}

export function creditLine(name: string, handle: string): string {
  if (!handle || handle === name) return name
  return `${name} (${handle})`
}

export function countLabel(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}
