import type { ReactNode } from 'react'
import { creatorCredit, routineById, routinesForStretch, stretchById } from '../data/catalog'
import {
  categoryLabel,
  countLabel,
  creditLine,
  focusCategories,
  orderedCategories,
  timingLabel,
} from '../lib/format'
import { routineVideo, stretchVideo } from '../lib/video'
import { WatchLink } from './WatchLink'

interface DetailFrameProps {
  backLabel: string
  onBack: () => void
  children: ReactNode
}

function DetailFrame({ backLabel, onBack, children }: DetailFrameProps) {
  return (
    <>
      <header className="backbar">
        <button type="button" onClick={onBack}>
          {backLabel}
        </button>
      </header>
      <div className="content detail">{children}</div>
    </>
  )
}

function Pills({ labels }: { labels: string[] }) {
  return (
    <div className="tags">
      {labels.map((label, index) => (
        <span key={label} className={index === 0 ? 'tag tag-accent' : 'tag'}>
          {label}
        </span>
      ))}
    </div>
  )
}

function Facts({ items }: { items: { label: string; value: string }[] }) {
  return (
    <div className="facts">
      {items.map((item) => (
        <div key={item.label} className="fact">
          <span>{item.label}</span>
          <strong>{item.value}</strong>
        </div>
      ))}
    </div>
  )
}

function CheckButton({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) {
  return (
    <button
      type="button"
      className={on ? 'check is-on' : 'check'}
      aria-pressed={on}
      aria-label={on ? `Mark ${label} not done` : `Mark ${label} done`}
      onClick={onToggle}
    >
      {on ? '✓' : ''}
    </button>
  )
}

interface RoutineDetailProps {
  routineId: string
  backLabel: string
  isChecked: (key: string) => boolean
  onBack: () => void
  onOpenStretch: (id: string) => void
  onToggleCheck: (key: string) => void
  onResetChecks: () => void
}

export function RoutineDetail({
  routineId,
  backLabel,
  isChecked,
  onBack,
  onOpenStretch,
  onToggleCheck,
  onResetChecks,
}: RoutineDetailProps) {
  const routine = routineById(routineId)
  const focus = focusCategories(routine.categories)
    .map((id) => categoryLabel(id))
    .join(', ')
  const checked = routine.moveIds.filter((id) => isChecked(checkKey(routine.id, id))).length
  const video = routineVideo(routine)

  return (
    <DetailFrame backLabel={backLabel} onBack={onBack}>
      <p className="kicker kicker-routine">Routine · {routine.minutes} min</p>
      <h1 className="detail-title">{routine.name}</h1>
      <Pills labels={orderedCategories(routine.categories).map((id) => categoryLabel(id))} />
      <Facts
        items={[
          { label: 'Duration', value: `${routine.minutes} min` },
          { label: 'Moves', value: countLabel(routine.moveIds.length, 'move', 'moves') },
          { label: 'Focus', value: focus },
          { label: 'Creator', value: creditLine(routine.creditName, routine.creditHandle) },
        ]}
      />
      <p className="note">{routine.note}</p>
      {video && <WatchLink video={video} name={routine.name} prominent />}

      <div className="steps-head">
        <h2>Stretches</h2>
        <p>
          {checked} of {routine.moveIds.length} checked
        </p>
        <button className="text-btn" type="button" onClick={onResetChecks}>
          Reset
        </button>
      </div>
      <ol className="steps">
        {routine.moveIds.map((id, index) => {
          const stretch = stretchById(id)
          const key = checkKey(routine.id, id)
          return (
            <li key={id} className="step">
              <div className="step-top">
                <span className="step-num">{index + 1}</span>
                <button className="step-title" type="button" onClick={() => onOpenStretch(id)}>
                  {stretch.name}
                </button>
                <CheckButton
                  on={isChecked(key)}
                  label={stretch.name}
                  onToggle={() => onToggleCheck(key)}
                />
              </div>
              <p className="step-meta">{timingLabel(stretch.timing)}</p>
              <p className="step-cue">{stretch.cue}</p>
              {stretch.extraNote && <p className="step-extra">{stretch.extraNote}</p>}
              <div className="step-links">
                <WatchLink video={stretchVideo(id, routine.id)} name={stretch.name} />
                {stretch.extraDemo && (
                  <a
                    className="watch-link"
                    href={stretch.extraDemo.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {stretch.extraDemo.label} ↗
                  </a>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </DetailFrame>
  )
}

interface StretchDetailProps {
  stretchId: string
  backLabel: string
  isChecked: (key: string) => boolean
  onBack: () => void
  onToggleCheck: (key: string) => void
  onResetChecks: () => void
  onOpenRoutine: (id: string) => void
}

export function StretchDetail({
  stretchId,
  backLabel,
  isChecked,
  onBack,
  onToggleCheck,
  onResetChecks,
  onOpenRoutine,
}: StretchDetailProps) {
  const stretch = stretchById(stretchId)
  const parents = routinesForStretch(stretch.id)
  const focus = focusCategories(stretch.areas)
    .map((id) => categoryLabel(id))
    .join(', ')
  const key = stretchCheckKey(stretch.id)
  const video = stretchVideo(stretch.id)

  return (
    <DetailFrame backLabel={backLabel} onBack={onBack}>
      <p className="kicker kicker-stretch">
        Stretch · {focusCategories(stretch.areas).map((id) => categoryLabel(id)).join(' · ')}
      </p>
      <h1 className="detail-title">{stretch.name}</h1>
      <Pills labels={orderedCategories(stretch.areas).map((id) => categoryLabel(id))} />
      <Facts
        items={[
          { label: 'Duration', value: timingLabel(stretch.timing) },
          { label: 'Focus', value: focus || 'Full body' },
          { label: 'Creator', value: creatorCredit(stretch.id) },
        ]}
      />
      <WatchLink video={video} name={stretch.name} prominent />
      {stretch.extraDemo && (
        <a className="watch-link" href={stretch.extraDemo.url} target="_blank" rel="noreferrer">
          {stretch.extraDemo.label} ↗
        </a>
      )}
      {parents.length > 0 && (
        <div className="parent-links">
          {parents.map((routine) => (
            <button key={routine.id} className="text-link" type="button" onClick={() => onOpenRoutine(routine.id)}>
              {routine.name}
            </button>
          ))}
        </div>
      )}

      <div className="steps-head">
        <h2>How to do it</h2>
        <button className="text-btn" type="button" onClick={onResetChecks}>
          Reset
        </button>
      </div>
      <ol className="steps">
        <li className="step">
          <div className="step-top">
            <span className="step-num">1</span>
            <p className="step-title-static">{stretch.name}</p>
            <CheckButton
              on={isChecked(key)}
              label={stretch.name}
              onToggle={() => onToggleCheck(key)}
            />
          </div>
          <p className="step-meta">{timingLabel(stretch.timing)}</p>
          <p className="step-cue">{stretch.cue}</p>
          {stretch.extraNote && <p className="step-extra">{stretch.extraNote}</p>}
        </li>
      </ol>
    </DetailFrame>
  )
}

export function checkKey(routineId: string, stretchId: string): string {
  return `routine:${routineId}:${stretchId}`
}

export function stretchCheckKey(stretchId: string): string {
  return `stretch:${stretchId}:done`
}
