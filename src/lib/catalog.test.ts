import { describe, expect, it } from 'vitest'
import { ROUTINES, STRETCHES, routineById, stretchById } from '../data/catalog'
import { filterRoutines, filterStretches } from './filter'
import { timingLabel } from './format'
import { highlightParts } from './search'
import { routineVideo, stretchVideo } from './video'

describe('recipe book', () => {
  it('lists 8 routines and 38 unique stretches', () => {
    expect(ROUTINES).toHaveLength(8)
    expect(STRETCHES).toHaveLength(38)
    expect(new Set(STRETCHES.map((stretch) => stretch.id)).size).toBe(38)
    for (const routine of ROUTINES) {
      for (const id of routine.moveIds) stretchById(id)
    }
  })

  it('keeps the original daily flow and its YouTube demos', () => {
    const routine = routineById('daily-10')
    expect(routine.moveIds).toEqual([
      'cat-cow',
      'open-book',
      'chin-tucks',
      'worlds-greatest',
      'hip-flexor',
      'figure-4',
      'hamstring',
      'childs-pose',
    ])
    for (const id of routine.moveIds) {
      expect(stretchById(id).demoUrl).toMatch(/^https:\/\/www\.youtube\.com\/watch\?v=/)
      expect(stretchVideo(id, routine.id)).toEqual({
        label: 'Watch video',
        url: stretchById(id).demoUrl,
      })
    }
    expect(stretchById('worlds-greatest').demoUrl).toBe('https://www.youtube.com/watch?v=tCwUnHRi7jY')
    expect(stretchById('childs-pose').demoUrl).toBe('https://www.youtube.com/watch?v=Ndhfm1Jxu2U')
    expect(stretchById('hip-flexor').extraDemo?.url).toBe('https://www.youtube.com/watch?v=m2u7jOCMyBg')
    expect(routineVideo(routine)).toBeNull()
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

  it('gives every stretch a video, and uses the routine reel on its steps', () => {
    for (const stretch of STRETCHES) {
      const video = stretchVideo(stretch.id)
      expect(video.url).toMatch(/^https:\/\//)
      if (stretch.demoUrl) {
        expect(video).toEqual({ label: 'Watch video', url: stretch.demoUrl })
      } else {
        expect(video.label).toBe('Watch reel')
        expect(video.url).toMatch(/^https:\/\/www\.instagram\.com\/reel\//)
      }
    }

    for (const routine of ROUTINES) {
      if (!routine.sourceUrl) continue
      expect(routineVideo(routine)).toEqual({ label: 'Watch reel', url: routine.sourceUrl })
      for (const id of routine.moveIds) {
        expect(stretchVideo(id, routine.id).url).toBe(routine.sourceUrl)
      }
    }
  })

  it('uses short hold and rep labels', () => {
    expect(timingLabel(stretchById('cat-cow').timing)).toBe('1 min')
    expect(timingLabel(stretchById('hip-hurdles').timing)).toBe('10 reps')
    expect(timingLabel(stretchById('thread-the-needle').timing)).toBe('30s each side')
    expect(timingLabel(stretchById('hip-flexor').timing)).toBe('1 min each side')
    expect(timingLabel(stretchById('standing-bent-knee-hamstring').timing)).toBe('1 min × 3')
    expect(timingLabel(stretchById('seated-core-activation').timing)).toBe('5s hold / 3s rest × 3')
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
