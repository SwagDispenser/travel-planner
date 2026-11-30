import { createStore } from 'zustand/vanilla'
import { persist } from 'zustand/middleware'
import type { PersistStorage } from 'zustand/middleware'
import { z } from 'zod'
import { destinationIdSchema } from '../../destinations/model/destination-id.ts'

type SavedData = { ids: number[] }
export type SavedState = SavedData & {
  save: (id: number) => void
  remove: (id: number) => void
}

export const SAVED_STORAGE_KEY = 'travel-planner-saved'

const storedSchema = z.object({
  version: z.literal(1),
  state: z.object({ ids: z.array(destinationIdSchema) }),
})

type SavedStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export function createSavedStore(storage: SavedStorage, onStorageError: (message: string) => void = () => {}) {
  // Validate persisted data and keep the app usable if browser storage is unavailable.
  const persistStorage: PersistStorage<SavedData> = {
    getItem(name) {
      try {
        const raw = storage.getItem(name)
        if (raw === null) return null
        const result = storedSchema.safeParse(JSON.parse(raw))
        if (!result.success) throw new Error('Invalid saved places')
        return { version: 1, state: { ids: [...new Set(result.data.state.ids)] } }
      } catch {
        onStorageError('Не вдалося відновити збережені місця. Ви можете створити список заново.')
        return null
      }
    },
    setItem(name, value) {
      try {
        storage.setItem(name, JSON.stringify(value))
      } catch {
        onStorageError('Браузер не дозволив зберегти зміни. Список працює до перезавантаження сторінки.')
      }
    },
    removeItem(name) {
      try {
        storage.removeItem(name)
      } catch {
        onStorageError('Не вдалося очистити збережені дані браузера.')
      }
    },
  }

  return createStore<SavedState>()(persist((set, get) => ({
    ids: [],
    save(id) {
      const validId = destinationIdSchema.parse(id)
      if (!get().ids.includes(validId)) set({ ids: [...get().ids, validId] })
    },
    remove(id) {
      if (get().ids.includes(id)) set({ ids: get().ids.filter((savedId) => savedId !== id) })
    },
  }), {
    name: SAVED_STORAGE_KEY,
    version: 1,
    storage: persistStorage,
    partialize: ({ ids }) => ({ ids }),
  }))
}
