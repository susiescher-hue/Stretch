import { useCallback, useState } from 'react'
import { loadChecks, saveChecks } from '../lib/libraryStore'

export function useLibrary() {
  const [checks, setChecks] = useState(loadChecks)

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

  return { isChecked, toggleCheck, resetChecks }
}
