import { useEffect, useRef, useState } from 'react'
import { BrowseScreen } from './components/BrowseScreen'
import { CompleteScreen } from './components/CompleteScreen'
import { RoutineDetail, StretchDetail } from './components/DetailScreen'
import { PickedBar } from './components/PickedBar'
import { PickedScreen } from './components/PickedScreen'
import { SessionScreen } from './components/SessionScreen'
import { TransitionScreen } from './components/TransitionScreen'
import { routineById, stretchById } from './data/catalog'
import { buildTimeline } from './data/timeline'
import type { CategoryId } from './data/types'
import { useLibrary } from './hooks/useLibrary'
import { usePersist } from './hooks/usePersist'
import { useSession } from './hooks/useSession'
import type { Segment } from './lib/filter'

type View =
  | { name: 'browse' }
  | { name: 'routine'; id: string }
  | { name: 'stretch'; id: string }
  | { name: 'picked' }

function viewKey(view: View, depth: number): string {
  if (view.name === 'browse') return 'browse'
  if (view.name === 'routine') return `routine:${view.id}:${depth}`
  if (view.name === 'stretch') return `stretch:${view.id}:${depth}`
  return `picked:${depth}`
}

function backLabel(stack: View[], segment: Segment): string {
  const current = stack[stack.length - 1]
  const previous = stack[stack.length - 2]
  if (!current || current.name === 'browse') return '‹ Back'
  if (previous?.name === 'routine') return '‹ Routine'
  if (previous?.name === 'picked') return '‹ Your session'
  if (current.name === 'stretch' || current.name === 'picked') return '‹ All stretches'
  if (segment === 'stretches') return '‹ All stretches'
  return '‹ All routines'
}

export default function App() {
  const persist = usePersist()
  const library = useLibrary()
  const session = useSession({
    muted: persist.state.muted,
    onComplete: persist.completeToday,
  })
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

  const restoreScroll = () => {
    const current = stackRef.current
    const top = current[current.length - 1]
    if (!top) return
    const y = scrolls.current[viewKey(top, current.length - 1)] ?? 0
    window.requestAnimationFrame(() => window.scrollTo(0, y))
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

  useEffect(() => {
    if (session.phase === 'idle') return
    window.scrollTo(0, 0)
  }, [session.phase, session.item])

  const startIds = (ids: string[], title: string, routineId?: string) => {
    const timeline = buildTimeline(ids, routineId)
    void session.start(timeline, title)
  }

  const showBar = session.phase === 'idle' && view.name !== 'picked' && library.picks.length > 0
  const label = backLabel(stack, segment)

  return (
    <div className={showBar ? 'app-shell has-picked' : 'app-shell'}>
      {session.phase === 'complete' && (
        <CompleteScreen
          title={session.title}
          moveCount={session.moveCount}
          streak={persist.streak}
          onHome={() => {
            session.goHome()
            restoreScroll()
          }}
        />
      )}

      {session.phase === 'run' && session.item?.kind === 'work' && (
        <SessionScreen
          session={session}
          muted={persist.state.muted}
          onToggleMute={() => persist.setMuted(!persist.state.muted)}
        />
      )}

      {session.phase === 'run' && session.item && session.item.kind !== 'work' && (
        <TransitionScreen
          item={session.item}
          remainingMs={session.remainingMs}
          pulse={session.pulse}
          onReady={() => {
            void session.skip()
          }}
        />
      )}

      {session.phase === 'idle' && view.name === 'browse' && (
        <BrowseScreen
          query={query}
          segment={segment}
          category={category}
          picked={library.picks}
          streak={persist.streak}
          lastCompleted={persist.state.lastCompleted}
          doneToday={persist.doneToday}
          muted={persist.state.muted}
          onQuery={setQuery}
          onSegment={setSegment}
          onCategory={setCategory}
          onTogglePick={library.togglePick}
          onOpenRoutine={(id) => push({ name: 'routine', id })}
          onOpenStretch={(id) => push({ name: 'stretch', id })}
          onToggleMute={() => persist.setMuted(!persist.state.muted)}
          onClearFilters={() => {
            setQuery('')
            setCategory('all')
          }}
        />
      )}

      {session.phase === 'idle' && view.name === 'routine' && (
        <RoutineDetail
          routineId={view.id}
          backLabel={label}
          picked={library.picks}
          isChecked={library.isChecked}
          onBack={pop}
          onOpenStretch={(id) => push({ name: 'stretch', id })}
          onTogglePick={library.togglePick}
          onToggleCheck={library.toggleCheck}
          onResetChecks={() => library.resetChecks(`routine:${view.id}:`)}
          onStart={() => {
            const routine = routineById(view.id)
            rememberScroll()
            startIds(routine.moveIds, routine.name, routine.id)
          }}
        />
      )}

      {session.phase === 'idle' && view.name === 'stretch' && (
        <StretchDetail
          stretchId={view.id}
          backLabel={label}
          picked={library.picks.includes(view.id)}
          isChecked={library.isChecked}
          onBack={pop}
          onTogglePick={() => library.togglePick(view.id)}
          onToggleCheck={library.toggleCheck}
          onResetChecks={() => library.resetChecks(`stretch:${view.id}:`)}
          onStart={() => {
            const stretch = stretchById(view.id)
            rememberScroll()
            startIds([stretch.id], stretch.name)
          }}
          onOpenRoutine={(id) => push({ name: 'routine', id })}
        />
      )}

      {session.phase === 'idle' && view.name === 'picked' && (
        <PickedScreen
          ids={library.picks}
          backLabel={label}
          onBack={pop}
          onOpenStretch={(id) => push({ name: 'stretch', id })}
          onRemove={library.removePick}
          onClear={library.clearPicks}
          onStart={() => {
            rememberScroll()
            startIds(library.picks, 'Custom session')
          }}
        />
      )}

      {showBar && (
        <PickedBar
          count={library.picks.length}
          onStart={() => {
            rememberScroll()
            startIds(library.picks, 'Custom session')
          }}
          onView={() => push({ name: 'picked' })}
          onClear={library.clearPicks}
        />
      )}
    </div>
  )
}
