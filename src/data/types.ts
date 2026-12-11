export type Side = 'left' | 'right'

export type CategoryId =
  | 'hips'
  | 'hamstrings'
  | 'back'
  | 'glutes'
  | 'shoulders'
  | 'quads'
  | 'core'
  | 'warmup'
  | 'evening'
  | 'quick'

export interface Timing {
  /** Countdown for one round, on one side. */
  seconds: number
  bilateral?: boolean
  /** Which side plays first. Defaults to left, matching the original daily flow. */
  firstSide?: Side
  /** Shown on the timer for rep-based sets, e.g. "10 reps". */
  repsLabel?: string
  /** Repeat the work this many times on each side. Defaults to 1. */
  rounds?: number
  /** Rest between rounds, in seconds. Omitted means no rest screen. */
  restSeconds?: number
  /** Recipe-card wording when the generated label is not friendly enough. */
  label?: string
}

export interface CatalogStretch {
  id: string
  name: string
  areas: CategoryId[]
  purpose: string
  cue: string
  timing: Timing
  demoUrl?: string
  extraNote?: string
  extraDemo?: { label: string; url: string }
}

export interface Routine {
  id: string
  name: string
  /** Friendly length shown on the recipe card. */
  minutes: number
  categories: CategoryId[]
  creditName: string
  creditHandle: string
  sourceUrl?: string
  note: string
  moveIds: string[]
}

export interface DemoLink {
  label: string
  url: string
}

interface TimelineBase {
  id: string
  name: string
  purpose: string
  seconds: number
  moveNumber: number
  moveCount: number
  links: DemoLink[]
}

export interface WorkItem extends TimelineBase {
  kind: 'work'
  cue: string
  side: Side | null
  repsLabel?: string
  roundLabel?: string
  extraNote?: string
  extraDemo?: { label: string; url: string }
}

export interface SwitchItem extends TimelineBase {
  kind: 'switch'
  from: Side
  to: Side
}

export interface RestItem extends TimelineBase {
  kind: 'rest'
  nextLabel: string
}

export type TimelineItem = WorkItem | SwitchItem | RestItem
