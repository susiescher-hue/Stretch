import type { CategoryId, Side, Timing } from '../data/types'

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

export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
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

export function timingLabel(timing: Timing): string {
  if (timing.label) return timing.label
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

export function timingFact(timing: Timing): string {
  const rounds = timing.rounds ?? 1
  const rest = timing.restSeconds ?? 0
  if (timing.repsLabel && rounds > 1) {
    return timing.bilateral ? `${timing.repsLabel} × ${rounds} / side` : `${timing.repsLabel} × ${rounds}`
  }
  if (timing.repsLabel) return timing.repsLabel
  if (rest > 0) return `${timing.seconds}s on · ${rest}s rest`
  if (rounds > 1) return `${formatSeconds(timing.seconds)} × ${rounds}`
  if (timing.bilateral) return `${formatSeconds(timing.seconds)} / side`
  return formatSeconds(timing.seconds)
}

export function workSeconds(timing: Timing): number {
  const rounds = timing.rounds ?? 1
  const sides = timing.bilateral ? 2 : 1
  return timing.seconds * rounds * sides
}

export function sideLabel(side: Side | null): string | null {
  if (side === 'left') return 'Left side'
  if (side === 'right') return 'Right side'
  return null
}

export function creditLine(name: string, handle: string): string {
  if (!handle || handle === name) return name
  return `${name} (${handle})`
}

export function countLabel(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}
