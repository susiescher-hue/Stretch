import type { ReactNode } from 'react'
import { creatorCredit, routineById, routinesForStretch, stretchById } from '../data/catalog'
import { playbackLinks } from '../data/timeline'
import type { CatalogStretch } from '../data/types'
import {
  categoryLabel,
  countLabel,
  creditLine,
  focusCategories,
  orderedCategories,
  timingFact,
  timingLabel,
} from '../lib/format'
import { PickButton } from './PickButton'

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

function LinkButtons({ stretch, routineId }: { stretch: CatalogStretch; routineId?: string }) {
  const links = playbackLinks(stretch.id, routineId).filter((link) => link.label !== 'Deeper couch stretch')
  const extra = stretch.extraDemo
  return (
    <div className="link-stack">
      {links.map((link) => {
        const text = `${link.label} ↗`
        return (
          <a key={link.url} className="reel-link" href={link.url} target="_blank" rel="noreferrer">
            {text}
          </a>
        )
      })}
      {extra && (
        <a className="reel-link" href={extra.url} target="_blank" rel="noreferrer">
          {extra.label} ↗
        </a>
      )}
    </div>
  )
}

interface RoutineDetailProps {
  routineId: string
  backLabel: string
  picked: string[]
  isChecked: (key: string) => boolean
  onBack: () => void
  onOpenStretch: (id: string) => void
  onTogglePick: (id: string) => void
  onToggleCheck: (key: string) => void
  onResetChecks: () => void
  onStart: () => void
}

export function RoutineDetail({
  routineId,
  backLabel,
  picked,
  isChecked,
  onBack,
  onOpenStretch,
  onTogglePick,
  onToggleCheck,
  onResetChecks,
  onStart,
}: RoutineDetailProps) {
  const routine = routineById(routineId)
  const focus = focusCategories(routine.categories).map((id) => categoryLabel(id)).join(', ')
  const checked = routine.moveIds.filter((id) => isChecked(checkKey(routine.id, id))).length
  const hasReps = routine.moveIds.some((id) => stretchById(id).timing.repsLabel)

  return (
    <DetailFrame backLabel={backLabel} onBack={onBack}>
      <p className="kicker kicker-routine">Routine · {routine.minutes} min</p>
      <h1 className="detail-title">{routine.name}</h1>
      <Pills labels={orderedCategories(routine.categories).map((id) => categoryLabel(id))} />
      <Facts
        items={[
          { label: 'Time', value: `${routine.minutes} min` },
          { label: 'Moves', value: String(routine.moveIds.length) },
          { label: 'Focus', value: focus },
          { label: 'Source', value: creditLine(routine.creditName, routine.creditHandle) },
        ]}
      />
      <p className="note">{routine.note}</p>
      {routine.sourceUrl && (
        <a className="reel-link" href={routine.sourceUrl} target="_blank" rel="noreferrer">
          Original reel ↗
        </a>
      )}
      <button className="primary start-btn" type="button" onClick={onStart}>
        Start Guided Timer
      </button>
      {hasReps && (
        <p className="hint">
          Rep steps count down from 45 seconds. Tap Next when you finish the reps.
        </p>
      )}

      <div className="steps-head">
        <h2>Steps</h2>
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
              {stretch.extraNote && <p className="note">{stretch.extraNote}</p>}
              <div className="step-actions">
                <PickButton
                  name={stretch.name}
                  picked={picked.includes(id)}
                  onToggle={() => onTogglePick(id)}
                />
                {stretch.demoUrl && (
                  <a className="text-link" href={stretch.demoUrl} target="_blank" rel="noreferrer">
                    Watch demo ↗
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
  picked: boolean
  isChecked: (key: string) => boolean
  onBack: () => void
  onTogglePick: () => void
  onToggleCheck: (key: string) => void
  onResetChecks: () => void
  onStart: () => void
  onOpenRoutine: (id: string) => void
}

export function StretchDetail({
  stretchId,
  backLabel,
  picked,
  isChecked,
  onBack,
  onTogglePick,
  onToggleCheck,
  onResetChecks,
  onStart,
  onOpenRoutine,
}: StretchDetailProps) {
  const stretch = stretchById(stretchId)
  const parents = routinesForStretch(stretch.id)
  const focus = focusCategories(stretch.areas).map((id) => categoryLabel(id)).join(', ')
  const key = stretchCheckKey(stretch.id)
  const steps = [stretch.cue, stretch.extraNote].filter((step): step is string => Boolean(step))

  return (
    <DetailFrame backLabel={backLabel} onBack={onBack}>
      <p className="kicker kicker-stretch">
        Stretch · {focusCategories(stretch.areas).map((id) => categoryLabel(id)).join(' · ')}
      </p>
      <h1 className="detail-title">{stretch.name}</h1>
      <Pills labels={orderedCategories(stretch.areas).map((id) => categoryLabel(id))} />
      <Facts
        items={[
          { label: 'Time', value: timingFact(stretch.timing) },
          { label: 'Focus', value: focus || 'Full body' },
          { label: 'Source', value: creatorCredit(stretch.id) },
          { label: 'In', value: countLabel(parents.length, 'routine', 'routines') },
        ]}
      />
      {parents.length > 0 && (
        <div className="parent-links">
          {parents.map((routine) => (
            <button key={routine.id} className="text-link" type="button" onClick={() => onOpenRoutine(routine.id)}>
              {routine.name}
            </button>
          ))}
        </div>
      )}
      <LinkButtons stretch={stretch} />
      <div className="detail-actions">
        <button className="primary start-btn" type="button" onClick={onStart}>
          Start Guided Timer
        </button>
        <PickButton name={stretch.name} picked={picked} onToggle={onTogglePick} />
      </div>
      {stretch.timing.repsLabel && (
        <p className="hint">Tap Next when you finish the reps. The countdown is a 45-second guide.</p>
      )}

      <div className="steps-head">
        <h2>How to do it</h2>
        <button className="text-btn" type="button" onClick={onResetChecks}>
          Reset
        </button>
      </div>
      <ol className="steps">
        {steps.map((cue, index) => (
          <li key={cue} className="step">
            <div className="step-top">
              <span className="step-num">{index + 1}</span>
              <p className="step-title-static">{index === 0 ? timingLabel(stretch.timing) : 'Optional'}</p>
              {index === 0 && (
                <CheckButton
                  on={isChecked(key)}
                  label={stretch.name}
                  onToggle={() => onToggleCheck(key)}
                />
              )}
            </div>
            <p className="step-cue">{cue}</p>
          </li>
        ))}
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
