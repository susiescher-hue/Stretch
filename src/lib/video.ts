import { routineById, routinesForStretch, stretchById } from '../data/catalog'
import type { Routine } from '../data/types'

export interface VideoLink {
  label: 'Watch video' | 'Watch reel'
  url: string
}

/** The video for a stretch. Inside a reel routine, that reel is the demo. */
export function stretchVideo(stretchId: string, routineId?: string): VideoLink {
  if (routineId) {
    const routine = routineById(routineId)
    if (routine.sourceUrl) return { label: 'Watch reel', url: routine.sourceUrl }
  }

  const stretch = stretchById(stretchId)
  if (stretch.demoUrl) return { label: 'Watch video', url: stretch.demoUrl }

  const reel = routinesForStretch(stretchId).find((routine) => routine.sourceUrl)
  if (reel?.sourceUrl) return { label: 'Watch reel', url: reel.sourceUrl }

  throw new Error(`No video for stretch: ${stretchId}`)
}

/** One reel for the whole routine. The daily flow links each stretch instead. */
export function routineVideo(routine: Routine): VideoLink | null {
  if (!routine.sourceUrl) return null
  return { label: 'Watch reel', url: routine.sourceUrl }
}
