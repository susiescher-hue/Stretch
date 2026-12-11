import { countLabel } from '../lib/format'
import { formatStamp, todayStamp } from '../lib/dates'

interface CompleteScreenProps {
  title: string
  moveCount: number
  streak: number
  onHome: () => void
}

export function CompleteScreen({ title, moveCount, streak, onHome }: CompleteScreenProps) {
  return (
    <div className="content transition">
      <article className="complete-card">
        <p className="done-stamp">Done for today</p>
        <h2>That was enough.</h2>
        <p className="lede">
          {title}. {countLabel(moveCount, 'move', 'moves')}. Stamped {formatStamp(todayStamp())}.
        </p>
        <p className="streak-line">
          Streak: <strong>{streak}</strong> {streak === 1 ? 'day' : 'days'}
        </p>
        <button className="primary" type="button" onClick={onHome}>
          Back to stretches
        </button>
      </article>
    </div>
  )
}
