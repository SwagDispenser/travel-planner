import { useNotificationStore } from '../model/notification-store'

export function Notification() {
  const notification = useNotificationStore((state) => state.notification)
  const dismiss = useNotificationStore((state) => state.dismiss)
  if (!notification) return null

  return (
    <div className={`notification notification--${notification.kind}`} role={notification.kind === 'error' ? 'alert' : 'status'}>
      <p className="notification__message">{notification.message}</p>
      <button className="notification__close" type="button" onClick={dismiss} aria-label="Закрити повідомлення">Закрити</button>
    </div>
  )
}
