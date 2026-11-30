import { useNotificationStore } from '../../../shared/model/notification-store'
import { useSavedStore } from '../hooks/useSavedStore'

type SaveDestinationButtonProps = { id: number; name: string }

export function SaveDestinationButton({ id, name }: SaveDestinationButtonProps) {
  const isSaved = useSavedStore((state) => state.ids.includes(id))
  const save = useSavedStore((state) => state.save)
  const remove = useSavedStore((state) => state.remove)
  const show = useNotificationStore((state) => state.show)

  function handleClick() {
    // Storage failures can replace this message with an error during the action.
    show(isSaved ? `«${name}» видалено зі збережених.` : `«${name}» додано до збережених.`)
    if (isSaved) remove(id)
    else save(id)
  }

  return (
    <button
      className="button button--secondary"
      type="button"
      aria-pressed={isSaved}
      aria-label={isSaved ? `Видалити ${name} зі збережених` : `Зберегти ${name}`}
      onClick={handleClick}
    >
      {isSaved ? 'Видалити зі збережених' : 'Зберегти місце'}
    </button>
  )
}
