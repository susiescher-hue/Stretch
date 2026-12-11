interface PickButtonProps {
  name: string
  picked: boolean
  onToggle: () => void
}

export function PickButton({ name, picked, onToggle }: PickButtonProps) {
  return (
    <button
      type="button"
      className={picked ? 'pick is-on' : 'pick'}
      aria-pressed={picked}
      aria-label={picked ? `Remove ${name} from your session` : `Pick ${name}`}
      onClick={(event) => {
        event.stopPropagation()
        onToggle()
      }}
    >
      {picked ? '✓ Picked' : '+ Pick'}
    </button>
  )
}
