import { useRef, useState } from 'react'
import { BrowseScreen } from './components/BrowseScreen'
import { RoutineDetail, StretchDetail } from './components/DetailScreen'
import type { CategoryId } from './data/types'
import { useLibrary } from './hooks/useLibrary'
import type { Segment } from './lib/filter'

type View =
  | { name: 'browse' }
  | { name: 'routine'; id: string }
  | { name: 'stretch'; id: string }

function viewKey(view: View, depth: number): string {
  if (view.name === 'browse') return 'browse'
  if (view.name === 'routine') return `routine:${view.id}:${depth}`
  return `stretch:${view.id}:${depth}`
}

function backLabel(stack: View[]): string {
  const previous = stack[stack.length - 2]
  if (previous?.name === 'routine') return '‹ Routine'
  if (previous?.name === 'stretch') return '‹ Stretch'
  return '‹ All stretches'
}

export default function App() {
  const library = useLibrary()
  const [query, setQuery] = useState('')
  const [segment, setSegment] = useState<Segment>('all')
  const [category, setCategory] = useState<CategoryId | 'all'>('all')
  const [stack, setStack] = useState<View[]>([{ name: 'browse' }])
  const stackRef = useRef(stack)
  const scrolls = useRef<Record<string, number>>({})
  stackRef.current = stack
  const view = stack[stack.length - 1] ?? { name: 'browse' as const }

  const rememberScroll = () => {
    const current = stackRef.current
    const top = current[current.length - 1]
    if (!top) return
    scrolls.current[viewKey(top, current.length - 1)] = window.scrollY
  }

  const push = (next: View) => {
    rememberScroll()
    const nextStack = [...stackRef.current, next]
    stackRef.current = nextStack
    setStack(nextStack)
    window.requestAnimationFrame(() => window.scrollTo(0, 0))
  }

  const pop = () => {
    const current = stackRef.current
    if (current.length <= 1) return
    const nextStack = current.slice(0, -1)
    const prev = nextStack[nextStack.length - 1]
    stackRef.current = nextStack
    setStack(nextStack)
    const y = prev ? (scrolls.current[viewKey(prev, nextStack.length - 1)] ?? 0) : 0
    window.requestAnimationFrame(() => window.scrollTo(0, y))
  }

  const label = backLabel(stack)

  return (
    <div className="app-shell">
      {view.name === 'browse' && (
        <BrowseScreen
          query={query}
          segment={segment}
          category={category}
          onQuery={setQuery}
          onSegment={setSegment}
          onCategory={setCategory}
          onOpenRoutine={(id) => push({ name: 'routine', id })}
          onOpenStretch={(id) => push({ name: 'stretch', id })}
          onClearFilters={() => {
            setQuery('')
            setCategory('all')
          }}
        />
      )}

      {view.name === 'routine' && (
        <RoutineDetail
          routineId={view.id}
          backLabel={label}
          isChecked={library.isChecked}
          onBack={pop}
          onOpenStretch={(id) => push({ name: 'stretch', id })}
          onToggleCheck={library.toggleCheck}
          onResetChecks={() => library.resetChecks(`routine:${view.id}:`)}
        />
      )}

      {view.name === 'stretch' && (
        <StretchDetail
          stretchId={view.id}
          backLabel={label}
          isChecked={library.isChecked}
          onBack={pop}
          onToggleCheck={library.toggleCheck}
          onResetChecks={() => library.resetChecks(`stretch:${view.id}:`)}
          onOpenRoutine={(id) => push({ name: 'routine', id })}
        />
      )}
    </div>
  )
}
