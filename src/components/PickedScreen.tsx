import { stretchById } from '../data/catalog'
import { timingLabel } from '../lib/format'
import { PickButton } from './PickButton'

interface PickedScreenProps {
  ids: string[]
  backLabel: string
  onBack: () => void
  onOpenStretch: (id: string) => void
  onRemove: (id: string) => void
  onClear: () => void
  onStart: () => void
}

export function PickedScreen({
  ids,
  backLabel,
  onBack,
  onOpenStretch,
  onRemove,
  onClear,
  onStart,
}: PickedScreenProps) {
  return (
    <>
      <header className="backbar">
        <button type="button" onClick={onBack}>
          {backLabel}
        </button>
      </header>
      <div className="content detail">
        <p className="kicker kicker-routine">Custom session</p>
        <h1 className="detail-title">Your stretches</h1>
        <p className="lede">
          {ids.length === 0
            ? 'Nothing picked yet. Browse the book and tap + Pick.'
            : 'These play in the order you picked them.'}
        </p>
        {ids.length > 0 && (
          <button className="primary start-btn" type="button" onClick={onStart}>
            Start Guided Timer
          </button>
        )}
        <ol className="steps">
          {ids.map((id, index) => {
            const stretch = stretchById(id)
            return (
              <li key={id} className="step">
                <div className="step-top">
                  <span className="step-num">{index + 1}</span>
                  <button className="step-title" type="button" onClick={() => onOpenStretch(id)}>
                    {stretch.name}
                  </button>
                </div>
                <p className="step-meta">{timingLabel(stretch.timing)}</p>
                <div className="step-actions">
                  <PickButton name={stretch.name} picked onToggle={() => onRemove(id)} />
                </div>
              </li>
            )
          })}
        </ol>
        {ids.length > 0 && (
          <button className="text-btn" type="button" onClick={onClear}>
            Clear
          </button>
        )}
      </div>
    </>
  )
}
