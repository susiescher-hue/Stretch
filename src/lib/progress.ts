import type { TimelineItem, WorkItem } from '../data/types'

export type ChimeCue = 'segment' | 'switch' | 'rest' | 'session'

export function chimeCuesOnFinish(index: number, timeline: TimelineItem[]): ChimeCue[] {
  const item = timeline[index]
  if (!item) return []
  const last = index === timeline.length - 1
  if (item.kind === 'switch') return last ? ['switch', 'session'] : ['switch']
  if (item.kind === 'rest') return last ? ['rest', 'session'] : ['rest']
  const cues: ChimeCue[] = ['segment']
  if (last) cues.push('session')
  return cues
}

export function describeCue(item: TimelineItem, cue: ChimeCue): string {
  if (cue === 'session') return 'session'
  if (item.kind === 'switch' || cue === 'switch') return `switch:${item.id}`
  if (item.kind === 'rest' || cue === 'rest') return `rest:${item.id}`
  const side = (item as WorkItem).side ?? 'center'
  return `segment:${item.id}:${side}`
}

export function allSessionChimeLabels(timeline: TimelineItem[]): string[] {
  const labels: string[] = []
  for (let index = 0; index < timeline.length; index += 1) {
    for (const cue of chimeCuesOnFinish(index, timeline)) {
      labels.push(describeCue(timeline[index], cue))
    }
  }
  return labels
}

export function nextHint(timeline: TimelineItem[], index: number): string {
  const current = timeline[index]
  const next = timeline[index + 1]
  if (!next) return "Then you're done"
  if (next.kind === 'switch') return `Then switch to the ${next.to} side`
  if (next.kind === 'rest') return 'Then a short rest'
  if (next.kind === 'work' && next.id === current?.id && next.roundLabel) {
    const side = next.side === 'left' ? 'left side · ' : next.side === 'right' ? 'right side · ' : ''
    return `Next: ${side}${next.roundLabel}`
  }
  if (next.roundLabel && next.side) {
    const side = next.side === 'left' ? 'left' : 'right'
    return `Next: ${next.name}, ${side} side · ${next.roundLabel}`
  }
  if (next.roundLabel) return `Next: ${next.name} · ${next.roundLabel}`
  if (next.side) return `Next: ${next.name}, ${next.side} side`
  return `Next: ${next.name}`
}
