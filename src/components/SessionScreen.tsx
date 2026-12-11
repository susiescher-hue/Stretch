import type { useSession } from '../hooks/useSession'
import { sideLabel } from '../lib/format'
import { TimerRing } from './TimerRing'

type Session = ReturnType<typeof useSession>

interface SessionScreenProps {
  session: Session
  muted: boolean
  onToggleMute: () => void
}

export function SessionScreen({ session, muted, onToggleMute }: SessionScreenProps) {
  const item = session.item
  if (!item || item.kind !== 'work') return null
  const sideText = sideLabel(item.side)
  const reps = Boolean(item.repsLabel)

  return (
    <div className="content session">
      <header className="session-top">
        <p className="kicker kicker-routine">
          Move {item.moveNumber} of {item.moveCount}
          {item.roundLabel ? ` · ${item.roundLabel}` : ''}
        </p>
        <ol className="dots" aria-label={`Move ${item.moveNumber} of ${item.moveCount}`}>
          {Array.from({ length: item.moveCount }, (_, index) => (
            <li
              key={index}
              className={
                index + 1 < item.moveNumber ? 'is-done' : index + 1 === item.moveNumber ? 'is-now' : ''
              }
            />
          ))}
        </ol>
        <button className="text-btn mute-btn" type="button" onClick={onToggleMute}>
          {muted ? 'Chime off' : 'Chime on'}
        </button>
      </header>

      <article className={`active-card ${session.pulse ? 'is-pulse' : ''}`}>
        <p className="purpose">{item.purpose}</p>
        <h2>{item.name}</h2>
        <div className="pill-row">
          {sideText && <p className="side-pill">{sideText}</p>}
          {item.roundLabel && <p className="round-pill">{item.roundLabel}</p>}
        </div>
        {item.repsLabel && <p className="reps-banner">{item.repsLabel}</p>}
        <TimerRing
          remainingMs={session.remainingMs}
          durationMs={session.durationMs}
          pulse={session.pulse}
          label="Time left"
        />
        {reps && <p className="hint">Tap Next when you finish the reps.</p>}
        <p className="cue">{item.cue}</p>
        {item.extraNote && <p className="note">{item.extraNote}</p>}
        <div className="link-stack is-compact">
          {item.links.map((link) => (
            <a key={link.url} className="reel-link" href={link.url} target="_blank" rel="noreferrer">
              {link.label === 'Original reel' ? 'Original reel ↗' : `${link.label} ↗`}
            </a>
          ))}
        </div>
      </article>

      <div className="session-actions">
        <p className="hint next-hint">{session.nextHint}</p>
        {reps ? (
          <>
            <button className="primary" type="button" onClick={session.skip}>
              Next
            </button>
            <button className="ghost" type="button" onClick={session.running ? session.pause : session.resume}>
              {session.running ? 'Pause' : 'Resume'}
            </button>
          </>
        ) : (
          <>
            <button className="primary" type="button" onClick={session.running ? session.pause : session.resume}>
              {session.running ? 'Pause' : 'Resume'}
            </button>
            <button className="ghost" type="button" onClick={session.skip}>
              Skip
            </button>
          </>
        )}
        <button className="text-btn end-early" type="button" onClick={session.endEarly}>
          End early
        </button>
      </div>
    </div>
  )
}
