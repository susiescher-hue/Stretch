import type { RestItem, SwitchItem } from '../data/types'
import { formatClock } from '../lib/format'

interface TransitionScreenProps {
  item: SwitchItem | RestItem
  remainingMs: number
  pulse: boolean
  onReady: () => void
}

export function TransitionScreen({ item, remainingMs, pulse, onReady }: TransitionScreenProps) {
  const demo = item.links.find((link) => link.label === 'Watch demo') ?? item.links[0]

  return (
    <div className="content transition">
      <article className={`switch-card ${pulse ? 'is-pulse' : ''}`}>
        <p className="kicker kicker-routine">{item.kind === 'switch' ? 'Switch sides' : 'Rest'}</p>
        <h2>{item.name}</h2>
        {item.kind === 'switch' ? (
          <p className="lede">
            Come off the {item.from} and settle onto the {item.to}. Same shape. Same easy breath.
          </p>
        ) : (
          <p className="lede">Breathe. {item.nextLabel}.</p>
        )}
        <p className="switch-count" aria-live="polite">
          {formatClock(remainingMs)}
        </p>
        <button className="primary" type="button" onClick={onReady}>
          I&apos;m ready
        </button>
        {demo && (
          <a className="reel-link" href={demo.url} target="_blank" rel="noreferrer">
            {demo.label === 'Original reel' ? 'Original reel ↗' : `${demo.label} ↗`}
          </a>
        )}
      </article>
    </div>
  )
}
