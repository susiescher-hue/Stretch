import { ROUTINES, STRETCHES, routinesForStretch, stretchById } from '../data/catalog'
import type { CatalogStretch, CategoryId, Routine } from '../data/types'
import { categoryLabel, timingLabel } from './format'
import { fold, matchesQuery } from './search'

export type Segment = 'all' | 'routines' | 'stretches'

export function stretchHaystack(stretch: CatalogStretch): string {
  const routines = routinesForStretch(stretch.id)
  return fold(
    [
      stretch.name,
      stretch.cue,
      stretch.purpose,
      stretch.extraNote ?? '',
      timingLabel(stretch.timing),
      ...stretch.areas.map((area) => categoryLabel(area)),
      ...routines.flatMap((routine) => [
        routine.name,
        routine.note,
        routine.creditName,
        routine.creditHandle,
      ]),
    ].join(' \n '),
  )
}

export function routineHaystack(routine: Routine): string {
  const moves = routine.moveIds.map((id) => stretchById(id))
  return fold(
    [
      routine.name,
      routine.note,
      routine.creditName,
      routine.creditHandle,
      ...routine.categories.map((area) => categoryLabel(area)),
      ...moves.flatMap((stretch) => [
        stretch.name,
        stretch.cue,
        stretch.purpose,
        ...stretch.areas.map((area) => categoryLabel(area)),
      ]),
    ].join(' \n '),
  )
}

const stretchIndex = new Map(STRETCHES.map((stretch) => [stretch.id, stretchHaystack(stretch)]))
const routineIndex = new Map(ROUTINES.map((routine) => [routine.id, routineHaystack(routine)]))

export function filterRoutines(query: string, category: CategoryId | 'all'): Routine[] {
  return ROUTINES.filter((routine) => {
    if (category !== 'all' && !routine.categories.includes(category)) return false
    return matchesQuery(routineIndex.get(routine.id) ?? '', query)
  })
}

export function filterStretches(query: string, category: CategoryId | 'all'): CatalogStretch[] {
  return STRETCHES.filter((stretch) => {
    if (category !== 'all' && !stretch.areas.includes(category)) return false
    return matchesQuery(stretchIndex.get(stretch.id) ?? '', query)
  })
}
