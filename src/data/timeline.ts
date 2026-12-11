import { routinesForStretch, stretchById } from './catalog'
import type { DemoLink, RestItem, Side, SwitchItem, TimelineItem, Timing, WorkItem } from './types'

export const SWITCH_SECONDS = 4

function otherSide(side: Side): Side {
  return side === 'left' ? 'right' : 'left'
}

function sidesFor(timing: Timing): (Side | null)[] {
  if (!timing.bilateral) return [null]
  const first = timing.firstSide ?? 'left'
  return [first, otherSide(first)]
}

export function playbackLinks(stretchId: string, routineId?: string): DemoLink[] {
  const stretch = stretchById(stretchId)
  const links: DemoLink[] = []
  const seen = new Set<string>()
  const add = (link: DemoLink | undefined) => {
    if (!link || seen.has(link.url)) return
    seen.add(link.url)
    links.push(link)
  }

  if (stretch.demoUrl) add({ label: 'Watch demo', url: stretch.demoUrl })
  add(stretch.extraDemo)

  const reels = routinesForStretch(stretchId).filter(
    (routine) => routine.sourceUrl && (!routineId || routine.id === routineId),
  )
  for (const routine of reels) {
    if (!routine.sourceUrl) continue
    const label = reels.length > 1 ? `Original reel · ${routine.creditName}` : 'Original reel'
    add({ label, url: routine.sourceUrl })
  }
  return links
}

function describeNext(item: TimelineItem): string {
  if (item.kind === 'switch') return `Switch to the ${item.to} side`
  if (item.kind === 'rest') return item.nextLabel
  const side = item.side === 'left' ? 'Left side · ' : item.side === 'right' ? 'Right side · ' : ''
  const round = item.roundLabel ? `${item.roundLabel} · ` : ''
  return `${side}${round}${item.name}`
}

export function buildTimeline(stretchIds: string[], routineId?: string): TimelineItem[] {
  const stretches = stretchIds.map((id) => stretchById(id))
  const moveCount = stretches.length
  const items: TimelineItem[] = []

  stretches.forEach((stretch, moveIndex) => {
    const timing = stretch.timing
    const rounds = timing.rounds ?? 1
    const rest = timing.restSeconds ?? 0
    const sides = sidesFor(timing)
    const links = playbackLinks(stretch.id, routineId)
    const moveNumber = moveIndex + 1

    const base = {
      id: stretch.id,
      name: stretch.name,
      seconds: timing.seconds,
      moveNumber,
      moveCount,
      links,
    }

    sides.forEach((side, sideIndex) => {
      if (side && sideIndex > 0) {
        const from = sides[sideIndex - 1]
        if (from) {
          const switchItem: SwitchItem = {
            ...base,
            kind: 'switch',
            purpose: 'Switch sides',
            seconds: SWITCH_SECONDS,
            from,
            to: side,
          }
          items.push(switchItem)
        }
      }

      for (let round = 1; round <= rounds; round += 1) {
        const work: WorkItem = {
          ...base,
          kind: 'work',
          purpose: stretch.purpose,
          cue: stretch.cue,
          seconds: timing.seconds,
          side,
          repsLabel: timing.repsLabel,
          roundLabel: rounds > 1 ? `Round ${round} of ${rounds}` : undefined,
          extraNote: stretch.extraNote,
          extraDemo: stretch.extraDemo,
        }
        items.push(work)
        if (rest > 0) {
          const restItem: RestItem = {
            ...base,
            kind: 'rest',
            purpose: 'Rest',
            seconds: rest,
            nextLabel: 'Next up',
          }
          items.push(restItem)
        }
      }
    })
  })

  for (let index = 0; index < items.length; index += 1) {
    const item = items[index]
    if (item.kind !== 'rest') continue
    const next = items[index + 1]
    item.nextLabel = next ? describeNext(next) : "That's the end"
  }

  return items
}
