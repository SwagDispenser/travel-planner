import { useStore } from 'zustand'
import { useNotificationStore } from '../../../shared/model/notification-store'
import { createSavedStore } from '../model/saved-store'
import type { SavedState } from '../model/saved-store'

const savedStore = createSavedStore({
  getItem: (name) => window.localStorage.getItem(name),
  setItem: (name, value) => window.localStorage.setItem(name, value),
  removeItem: (name) => window.localStorage.removeItem(name),
}, (message) => useNotificationStore.getState().show(message, 'error'))

export function useSavedStore<Selected>(selector: (state: SavedState) => Selected) {
  return useStore(savedStore, selector)
}
