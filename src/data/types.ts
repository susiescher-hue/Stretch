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
  /** Hold length for one round, on one side. */
  seconds: number
  bilateral?: boolean
  /** Shown instead of a hold when the move is counted, e.g. "10 reps". */
  repsLabel?: string
  /** Repeat the set this many times. Defaults to 1. */
  rounds?: number
  /** Rest between rounds, in seconds. */
  restSeconds?: number
}

export interface CatalogStretch {
  id: string
  name: string
  areas: CategoryId[]
  purpose: string
  cue: string
  timing: Timing
  /** YouTube demo. Reel stretches use their routine's Instagram link instead. */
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
