import { describe, expect, it } from 'vitest'
import { ROUTINES, STRETCHES, routineById, stretchById } from '../data/catalog'
import { buildTimeline } from '../data/timeline'
import { filterRoutines, filterStretches } from './filter'
import { highlightParts } from './search'

describe('recipe book', () => {
  it('lists 8 routines and 38 unique stretches', () => {
    expect(ROUTINES).toHaveLength(8)
    expect(STRETCHES).toHaveLength(38)
    expect(new Set(STRETCHES.map((stretch) => stretch.id)).size).toBe(38)
    for (const routine of ROUTINES) {
      for (const id of routine.moveIds) stretchById(id)
    }
  })

  it('keeps one card for moves shared by two reels', () => {
    for (const id of ['hip-hurdles', 'seated-leg-raises', '90-90-hip-extensions']) {
      expect(STRETCHES.filter((stretch) => stretch.id === id)).toHaveLength(1)
      expect(routineById('leg-day-hip-5').moveIds).toContain(id)
      expect(routineById('hip-leg-warmup').moveIds).toContain(id)
    }
  })

  it('links every saved reel', () => {
    expect(ROUTINES.map((routine) => routine.sourceUrl).filter(Boolean)).toEqual([
      'https://www.instagram.com/reel/DeHDhO5xAX_/',
      'https://www.instagram.com/reel/DTTrt_Gktm_/',
      'https://www.instagram.com/reel/DQ0d7tJkS07/',
      'https://www.instagram.com/reel/CwhtuoOodKA/',
      'https://www.instagram.com/reel/DVIVESCDn8-/',
      'https://www.instagram.com/reel/DP2eH0bkZCe/',
      'https://www.instagram.com/reel/DQLRCGAEae5/',
    ])
  })

  it('filters by Core and by the quick hamstring reel', () => {
    expect(filterRoutines('', 'core').map((routine) => routine.id)).toEqual(['hamstring-release'])
    expect(filterStretches('', 'core').map((stretch) => stretch.id)).toEqual(['seated-core-activation'])
    const quick = filterRoutines('', 'quick').map((routine) => routine.id)
    expect(quick).toContain('safe-hamstring-knees')
    expect(quick).not.toContain('hamstring-release')
    expect(filterRoutines('belly glued', 'all').map((routine) => routine.id)).toEqual([
      'safe-hamstring-knees',
    ])
    expect(filterRoutines('dj kim', 'all')).toHaveLength(3)
  })

  it('highlights a curled apostrophe when the search uses a straight one', () => {
    const parts = highlightParts('World\u2019s Greatest Stretch', "world's")
    expect(parts.some((part) => part.match)).toBe(true)
    expect(parts.map((part) => part.text).join('')).toBe('World\u2019s Greatest Stretch')
  })
})

describe('new reel timers', () => {
  it('repeats each safe-hamstring hold for 60 seconds, three times', () => {
    const timeline = buildTimeline(routineById('safe-hamstring-knees').moveIds)
    const work = timeline.filter((item) => item.kind === 'work')
    expect(work).toHaveLength(6)
    expect(work.every((item) => item.seconds === 60)).toBe(true)
    expect(timeline.some((item) => item.kind === 'rest' || item.kind === 'switch')).toBe(false)
    expect(work.map((item) => (item.kind === 'work' ? item.roundLabel : ''))).toEqual([
      'Round 1 of 3',
      'Round 2 of 3',
      'Round 3 of 3',
      'Round 1 of 3',
      'Round 2 of 3',
      'Round 3 of 3',
    ])
  })

  it('starts the evening side folds on the right', () => {
    const timeline = buildTimeline(routineById('evening-recovery').moveIds)
    const first = timeline.find((item) => item.id === 'side-straddle-fold' && item.kind === 'work')
    expect(first && first.kind === 'work' ? first.side : null).toBe('right')
  })

  it('uses short holds, rests, and a rep countdown in the activation sequence', () => {
    const timeline = buildTimeline(routineById('hamstring-release').moveIds)
    expect(timeline.slice(0, 6).map((item) => `${item.kind}:${item.seconds}`)).toEqual([
      'work:5',
      'rest:3',
      'work:5',
      'rest:3',
      'work:5',
      'rest:3',
    ])
    const reps = timeline.filter(
      (item) => item.kind === 'work' && item.id === 'hip-flexor-quad-activation',
    )
    expect(reps).toHaveLength(6)
    expect(reps.every((item) => item.kind === 'work' && item.repsLabel === '10 reps' && item.seconds === 45)).toBe(
      true,
    )
    expect(timeline.some((item) => item.kind === 'switch' && item.id === 'crossed-ankle-hamstring')).toBe(true)
    expect(timeline.some((item) => item.kind === 'rest' && item.id === 'deep-seated-hamstring')).toBe(true)
  })
})
