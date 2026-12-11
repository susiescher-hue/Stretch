import { useCallback, useState } from 'react'
import { loadChecks, loadPicks, saveChecks, savePicks } from '../lib/libraryStore'

export function useLibrary() {
  const [picks, setPicks] = useState(loadPicks)
  const [checks, setChecks] = useState(loadChecks)

  const togglePick = useCallback((id: string) => {
    setPicks((current) => {
      const next = current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
      savePicks(next)
      return next
    })
  }, [])

  const clearPicks = useCallback(() => {
    setPicks([])
    savePicks([])
  }, [])

  const removePick = useCallback((id: string) => {
    setPicks((current) => {
      const next = current.filter((item) => item !== id)
      savePicks(next)
      return next
    })
  }, [])

  const isChecked = useCallback((key: string) => checks[key] === true, [checks])

  const toggleCheck = useCallback((key: string) => {
    setChecks((current) => {
      const next = { ...current }
      if (next[key]) delete next[key]
      else next[key] = true
      saveChecks(next)
      return next
    })
  }, [])

  const resetChecks = useCallback((prefix: string) => {
    setChecks((current) => {
      const next: Record<string, boolean> = {}
      for (const [key, value] of Object.entries(current)) {
        if (!key.startsWith(prefix) && value) next[key] = true
      }
      saveChecks(next)
      return next
    })
  }, [])

  return { picks, togglePick, clearPicks, removePick, isChecked, toggleCheck, resetChecks }
}
