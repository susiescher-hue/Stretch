import { countLabel } from '../lib/format'

interface PickedBarProps {
  count: number
  onStart: () => void
  onView: () => void
  onClear: () => void
}

export function PickedBar({ count, onStart, onView, onClear }: PickedBarProps) {
  if (count < 1) return null

  return (
    <div className="picked-bar" role="region" aria-label="Picked stretches">
      <p>{countLabel(count, 'stretch', 'stretches')} picked</p>
      <div className="picked-actions">
        <button className="primary" type="button" onClick={onStart}>
          Start timer
        </button>
        <button className="ghost" type="button" onClick={onView}>
          View list
        </button>
        <button className="text-btn" type="button" onClick={onClear}>
          Clear
        </button>
      </div>
    </div>
  )
}
