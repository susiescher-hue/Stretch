import { creatorCredit, stretchById } from '../data/catalog'
import type { CatalogStretch, CategoryId, Routine } from '../data/types'
import {
  filterRoutines,
  filterStretches,
  type Segment,
} from '../lib/filter'
import {
  CATEGORIES,
  categoryLabel,
  countLabel,
  creditLine,
  orderedCategories,
  primaryCategory,
  timingLabel,
} from '../lib/format'
import { formatStamp } from '../lib/dates'
import { Highlight } from './Highlight'
import { PickButton } from './PickButton'

interface BrowseScreenProps {
  query: string
  segment: Segment
  category: CategoryId | 'all'
  picked: string[]
  streak: number
  lastCompleted: string | null
  doneToday: boolean
  muted: boolean
  onQuery: (value: string) => void
  onSegment: (segment: Segment) => void
  onCategory: (category: CategoryId | 'all') => void
  onTogglePick: (id: string) => void
  onOpenRoutine: (id: string) => void
  onOpenStretch: (id: string) => void
  onToggleMute: () => void
  onClearFilters: () => void
}

const SEGMENTS: { id: Segment; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'routines', label: 'Routines' },
  { id: 'stretches', label: 'Stretches' },
]

function chipCount(
  id: CategoryId | 'all',
  segment: Segment,
  query: string,
): number {
  const routines = filterRoutines(query, id).length
  const stretches = filterStretches(query, id).length
  if (segment === 'routines') return routines
  if (segment === 'stretches') return stretches
  return routines + stretches
}

function Tags({ ids, query }: { ids: CategoryId[]; query: string }) {
  const ordered = orderedCategories(ids)
  return (
    <div className="tags">
      {ordered.map((id, index) => (
        <span key={id} className={index === 0 ? 'tag tag-accent' : 'tag'}>
          <Highlight text={categoryLabel(id)} query={query} />
        </span>
      ))}
    </div>
  )
}

function RoutineCard({
  routine,
  query,
  picked,
  onOpen,
  onOpenStretch,
  onTogglePick,
}: {
  routine: Routine
  query: string
  picked: string[]
  onOpen: () => void
  onOpenStretch: (id: string) => void
  onTogglePick: (id: string) => void
}) {
  return (
    <article className="card">
      <button className="card-main" type="button" onClick={onOpen}>
        <p className="kicker kicker-routine">Routine · {routine.minutes} min</p>
        <h2 className="card-title">
          <Highlight text={routine.name} query={query} />
        </h2>
        <p className="meta">
          <Highlight
            text={`${routine.minutes} min · ${countLabel(routine.moveIds.length, 'move', 'moves')} · ${creditLine(routine.creditName, routine.creditHandle)}`}
            query={query}
          />
        </p>
        <Tags ids={routine.categories} query={query} />
        <p className="cue-clamp">
          <Highlight text={routine.note} query={query} />
        </p>
      </button>
      <ol className="move-list">
        {routine.moveIds.map((id, index) => {
          const stretch = stretchById(id)
          return (
            <li key={id} className="move-row">
              <button className="move-link" type="button" onClick={() => onOpenStretch(id)}>
                <span className="step-num">{index + 1}</span>
                <span>
                  <strong>
                    <Highlight text={stretch.name} query={query} />
                  </strong>
                  <small>{timingLabel(stretch.timing)}</small>
                </span>
              </button>
              <PickButton
                name={stretch.name}
                picked={picked.includes(id)}
                onToggle={() => onTogglePick(id)}
              />
            </li>
          )
        })}
      </ol>
    </article>
  )
}

function StretchCard({
  stretch,
  query,
  picked,
  onOpen,
  onTogglePick,
}: {
  stretch: CatalogStretch
  query: string
  picked: boolean
  onOpen: () => void
  onTogglePick: () => void
}) {
  const area = primaryCategory(stretch.areas)
  return (
    <article className="card">
      <button className="card-main" type="button" onClick={onOpen}>
        <p className="kicker kicker-stretch">
          Stretch{area ? ` · ${categoryLabel(area)}` : ''}
        </p>
        <h2 className="card-title">
          <Highlight text={stretch.name} query={query} />
        </h2>
        <p className="meta">
          <Highlight
            text={`${timingLabel(stretch.timing)} · ${creatorCredit(stretch.id)}`}
            query={query}
          />
        </p>
        <Tags ids={stretch.areas} query={query} />
        <p className="cue-clamp">
          <Highlight text={stretch.cue} query={query} />
        </p>
      </button>
      <div className="card-actions">
        <PickButton name={stretch.name} picked={picked} onToggle={onTogglePick} />
      </div>
    </article>
  )
}

export function BrowseScreen({
  query,
  segment,
  category,
  picked,
  streak,
  lastCompleted,
  doneToday,
  muted,
  onQuery,
  onSegment,
  onCategory,
  onTogglePick,
  onOpenRoutine,
  onOpenStretch,
  onToggleMute,
  onClearFilters,
}: BrowseScreenProps) {
  const routines = filterRoutines(query, category)
  const stretches = filterStretches(query, category)
  const showRoutines = segment !== 'stretches'
  const showStretches = segment !== 'routines'
  const visibleRoutines = showRoutines ? routines : []
  const visibleStretches = showStretches ? stretches : []
  const nothing = visibleRoutines.length === 0 && visibleStretches.length === 0

  const countText =
    segment === 'routines'
      ? countLabel(routines.length, 'routine', 'routines')
      : segment === 'stretches'
        ? countLabel(stretches.length, 'stretch', 'stretches')
        : `${countLabel(routines.length, 'routine', 'routines')} · ${countLabel(stretches.length, 'stretch', 'stretches')}`

  return (
    <>
      <header className="topbar">
        <div className="title-row">
          <h1>Stretch</h1>
          <p className="count" aria-live="polite">
            {countText}
          </p>
        </div>
        <div className="search" role="search">
          <svg className="search-icon" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M16 16.5 20 20.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            placeholder="Titles, areas, cues, creators"
            aria-label="Search titles, body areas, cues, and creators"
            onChange={(event) => onQuery(event.target.value)}
          />
          {query && (
            <button className="search-clear" type="button" aria-label="Clear search" onClick={() => onQuery('')}>
              ×
            </button>
          )}
        </div>
        <div className="segments" role="tablist" aria-label="Browse">
          {SEGMENTS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={segment === item.id}
              className={segment === item.id ? 'is-on' : ''}
              onClick={() => onSegment(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="chips" role="toolbar" aria-label="Categories">
          <button
            type="button"
            className={category === 'all' ? 'chip is-on' : 'chip'}
            aria-pressed={category === 'all'}
            onClick={() => onCategory('all')}
          >
            All <span className="chip-count">{chipCount('all', segment, query)}</span>
          </button>
          {CATEGORIES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={category === item.id ? 'chip is-on' : 'chip'}
              aria-pressed={category === item.id}
              onClick={() => onCategory(category === item.id ? 'all' : item.id)}
            >
              {item.label} <span className="chip-count">{chipCount(item.id, segment, query)}</span>
            </button>
          ))}
        </div>
      </header>

      <div className="content">
        {nothing && (
          <div className="empty">
            <h2>Nothing matches</h2>
            <p>Try another word, or clear the filters.</p>
            <button className="ghost" type="button" onClick={onClearFilters}>
              Clear filters
            </button>
          </div>
        )}

        {visibleRoutines.length > 0 && (
          <section>
            {segment === 'all' && <h2 className="section-title">Routines</h2>}
            <div className="stack">
              {visibleRoutines.map((routine) => (
                <RoutineCard
                  key={routine.id}
                  routine={routine}
                  query={query}
                  picked={picked}
                  onOpen={() => onOpenRoutine(routine.id)}
                  onOpenStretch={onOpenStretch}
                  onTogglePick={onTogglePick}
                />
              ))}
            </div>
          </section>
        )}

        {visibleStretches.length > 0 && (
          <section>
            {segment === 'all' && <h2 className="section-title">Stretches</h2>}
            <div className="stack">
              {visibleStretches.map((stretch) => (
                <StretchCard
                  key={stretch.id}
                  stretch={stretch}
                  query={query}
                  picked={picked.includes(stretch.id)}
                  onOpen={() => onOpenStretch(stretch.id)}
                  onTogglePick={() => onTogglePick(stretch.id)}
                />
              ))}
            </div>
          </section>
        )}

        <footer className="footer">
          <p>
            {doneToday ? 'Done today' : 'Not done today'}
            {' · '}
            Streak {streak} {streak === 1 ? 'day' : 'days'}
            {' · '}
            Last {formatStamp(lastCompleted)}
          </p>
          <button className="text-btn" type="button" onClick={onToggleMute}>
            {muted ? 'Chime off' : 'Chime on'}
          </button>
          <p className="disclaimer">
            For everyday stiffness and mobility — not medical treatment. Move in a comfortable
            range. Stop if you feel sharp or radiating pain.
          </p>
        </footer>
      </div>
    </>
  )
}
