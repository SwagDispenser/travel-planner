import { create } from 'zustand'

type Notification = { message: string; kind: 'success' | 'error' }
type NotificationState = {
  notification: Notification | null
  show: (message: string, kind?: Notification['kind']) => void
  dismiss: () => void
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notification: null,
  show: (message, kind = 'success') => set({ notification: { message, kind } }),
  dismiss: () => set({ notification: null }),
}))
