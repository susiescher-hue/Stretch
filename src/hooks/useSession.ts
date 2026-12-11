import { useCallback, useEffect, useRef, useState } from 'react'
import type { TimelineItem } from '../data/types'
import { hapticPulse, playChime, releaseAudio, unlockAudio } from '../lib/chime'
import { chimeCuesOnFinish, nextHint } from '../lib/progress'

const ADVANCE_FLASH_MS = 650
const SESSION_CHIME_GAP_MS = 420

export type SessionPhase = 'idle' | 'run' | 'complete'

export function useSession(options: { muted: boolean; onComplete: () => void }) {
  const [phase, setPhase] = useState<SessionPhase>('idle')
  const [timeline, setTimeline] = useState<TimelineItem[]>([])
  const [index, setIndex] = useState(0)
  const [title, setTitle] = useState('')
  const [running, setRunning] = useState(false)
  const [remainingMs, setRemainingMs] = useState(0)
  const [endAt, setEndAt] = useState<number | null>(null)
  const [pulse, setPulse] = useState(false)

  const finishingRef = useRef(false)
  const advanceTimer = useRef<number | null>(null)
  const indexRef = useRef(0)
  const timelineRef = useRef<TimelineItem[]>([])
  const onCompleteRef = useRef(options.onComplete)
  const mutedRef = useRef(options.muted)

  const clearAdvance = useCallback(() => {
    if (advanceTimer.current !== null) {
      window.clearTimeout(advanceTimer.current)
      advanceTimer.current = null
    }
  }, [])

  useEffect(() => {
    onCompleteRef.current = options.onComplete
  }, [options.onComplete])

  useEffect(() => {
    mutedRef.current = options.muted
  }, [options.muted])

  const ding = useCallback((count = 1) => {
    setPulse(true)
    window.setTimeout(() => setPulse(false), 900)
    if (mutedRef.current) {
      hapticPulse()
      return
    }
    void playChime()
    hapticPulse()
    if (count > 1) {
      window.setTimeout(() => {
        if (!mutedRef.current) void playChime()
        hapticPulse()
      }, SESSION_CHIME_GAP_MS)
    }
  }, [])

  const beginAt = useCallback((nextIndex: number, items: TimelineItem[]) => {
    const item = items[nextIndex]
    if (!item) return
    clearAdvance()
    const ms = item.seconds * 1000
    finishingRef.current = false
    indexRef.current = nextIndex
    timelineRef.current = items
    setTimeline(items)
    setIndex(nextIndex)
    setRemainingMs(ms)
    setEndAt(Date.now() + ms)
    setRunning(true)
    setPhase('run')
  }, [clearAdvance])

  const goHome = useCallback(() => {
    clearAdvance()
    finishingRef.current = false
    setPhase('idle')
    setRunning(false)
    setEndAt(null)
    setRemainingMs(0)
    setPulse(false)
    releaseAudio()
  }, [clearAdvance])

  const finishCurrent = useCallback(() => {
    if (finishingRef.current) return
    finishingRef.current = true
    setRunning(false)
    const items = timelineRef.current
    const currentIndex = indexRef.current
    const cues = chimeCuesOnFinish(currentIndex, items)
    if (cues.length > 0) ding(cues.length)
    clearAdvance()
    advanceTimer.current = window.setTimeout(() => {
      advanceTimer.current = null
      const nextIndex = currentIndex + 1
      if (nextIndex >= items.length) {
        setPhase('complete')
        setEndAt(null)
        onCompleteRef.current()
        return
      }
      beginAt(nextIndex, items)
    }, ADVANCE_FLASH_MS)
  }, [beginAt, clearAdvance, ding])

  useEffect(() => {
    if (!running || endAt === null || phase !== 'run') return

    let frame = 0
    const tick = () => {
      const left = endAt - Date.now()
      if (left <= 0) {
        setRemainingMs(0)
        finishCurrent()
        return
      }
      setRemainingMs(left)
      frame = window.requestAnimationFrame(tick)
    }
    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [endAt, finishCurrent, phase, running])

  const start = useCallback(
    async (items: TimelineItem[], name: string) => {
      if (items.length === 0) return
      try {
        await unlockAudio()
      } catch {
        // The countdown still runs if the phone blocks audio.
      }
      setTitle(name)
      beginAt(0, items)
    },
    [beginAt],
  )

  const pause = useCallback(() => {
    void unlockAudio()
    const item = timelineRef.current[indexRef.current]
    if (!running || endAt === null || phase !== 'run' || item?.kind !== 'work') return
    setRemainingMs(Math.max(0, endAt - Date.now()))
    setEndAt(null)
    setRunning(false)
  }, [endAt, phase, running])

  const resume = useCallback(async () => {
    await unlockAudio()
    const item = timelineRef.current[indexRef.current]
    if (running || phase !== 'run' || item?.kind !== 'work') return
    setEndAt(Date.now() + remainingMs)
    setRunning(true)
  }, [phase, remainingMs, running])

  const skip = useCallback(async () => {
    await unlockAudio()
    if (phase !== 'run') return
    finishCurrent()
  }, [finishCurrent, phase])

  const endEarly = useCallback(() => {
    goHome()
  }, [goHome])

  const item = phase === 'run' ? (timeline[index] ?? null) : null

  return {
    phase,
    item,
    title,
    timeline,
    running,
    remainingMs,
    durationMs: item ? item.seconds * 1000 : 0,
    pulse,
    nextHint: item ? nextHint(timeline, index) : '',
    moveCount: timeline[0]?.moveCount ?? 0,
    start,
    pause,
    resume,
    skip,
    endEarly,
    goHome,
  }
}
