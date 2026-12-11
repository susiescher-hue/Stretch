import { describe, expect, it } from 'vitest'
import { routineById, stretchById } from '../data/catalog'
import { buildTimeline } from '../data/timeline'
import { workSeconds } from './format'
import { allSessionChimeLabels, chimeCuesOnFinish } from './progress'

const daily = () => buildTimeline(routineById('daily-10').moveIds, 'daily-10')

describe('daily routine', () => {
  it('keeps the original eight stretches and demo links', () => {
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
    }
    expect(stretchById('worlds-greatest').demoUrl).toBe('https://www.youtube.com/watch?v=tCwUnHRi7jY')
    expect(stretchById('childs-pose').demoUrl).toBe('https://www.youtube.com/watch?v=Ndhfm1Jxu2U')
    expect(stretchById('hip-flexor').extraDemo?.url).toBe('https://www.youtube.com/watch?v=m2u7jOCMyBg')
  })

  it('is about ten minutes of stretching, before the side-switch pauses', () => {
    const total = routineById('daily-10').moveIds.reduce(
      (sum, id) => sum + workSeconds(stretchById(id).timing),
      0,
    )
    expect(total).toBe(620)
  })
})

describe('guided timer cues', () => {
  it('dings on every stretch, every side switch, and session end', () => {
    expect(allSessionChimeLabels(daily())).toEqual([
      'segment:cat-cow:center',
      'segment:open-book:left',
      'switch:open-book',
      'segment:open-book:right',
      'segment:chin-tucks:center',
      'segment:worlds-greatest:left',
      'switch:worlds-greatest',
      'segment:worlds-greatest:right',
      'segment:hip-flexor:left',
      'switch:hip-flexor',
      'segment:hip-flexor:right',
      'segment:figure-4:left',
      'switch:figure-4',
      'segment:figure-4:right',
      'segment:hamstring:left',
      'switch:hamstring',
      'segment:hamstring:right',
      'segment:childs-pose:center',
      'session',
    ])
  })

  it('walks eighteen timer beats, including both sides of figure-4 and hamstring', () => {
    const timeline = daily()
    expect(timeline).toHaveLength(18)
    const figureSwitch = timeline.findIndex((item) => item.kind === 'switch' && item.id === 'figure-4')
    expect(chimeCuesOnFinish(figureSwitch, timeline)).toEqual(['switch'])
    expect(chimeCuesOnFinish(timeline.length - 1, timeline)).toEqual(['segment', 'session'])
  })
})
