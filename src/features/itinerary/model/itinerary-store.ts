import { create } from 'zustand'
import { itineraryRepository } from '../data-access/itinerary-repository'
import { useNotificationStore } from '../../../shared/model/notification-store'
import { stopSchema, stopValuesSchema } from './stop'
import type { ItineraryStop, StopValues } from './stop'

type ItineraryState = {
  stops: ItineraryStop[]
  deleteId: string | null
  requestDelete: (id: string | null) => void
  add: (destinationId: number, values: StopValues) => void
  update: (id: string, values: StopValues) => void
  remove: (id: string) => void
  move: (id: string, direction: -1 | 1) => void
}

function restoreStops(): ItineraryStop[] {
  try {
    return itineraryRepository.getAll()
  } catch (error) {
    useNotificationStore.getState().show(error instanceof Error ? error.message : 'Не вдалося відновити маршрут.', 'error')
    return []
  }
}

export const useItineraryStore = create<ItineraryState>((set, get) => {
  function commit(stops: ItineraryStop[]) {
    // Write first: a storage error must leave the current UI state intact.
    itineraryRepository.saveAll(stops)
    set({ stops })
  }

  return {
    stops: restoreStops(),
    deleteId: null,
    requestDelete: (deleteId) => set({ deleteId }),
    add(destinationId, values) {
      const stop = stopSchema.parse({ ...values, destinationId, id: crypto.randomUUID() })
      commit([...get().stops, stop])
    },
    update(id, values) {
      if (!get().stops.some((stop) => stop.id === id)) throw new Error('Зупинку не знайдено.')
      const validValues = stopValuesSchema.parse(values)
      commit(get().stops.map((stop) => stop.id === id ? { ...stop, ...validValues } : stop))
    },
    remove(id) {
      if (!get().stops.some((stop) => stop.id === id)) throw new Error('Зупинку вже видалено.')
      commit(get().stops.filter((stop) => stop.id !== id))
      set({ deleteId: null })
    },
    move(id, direction) {
      const stops = [...get().stops]
      const index = stops.findIndex((stop) => stop.id === id)
      const otherIndex = index + direction
      const current = stops[index]
      const other = stops[otherIndex]
      if (!current || !other) throw new Error('Неможливо змінити порядок цих зупинок.')
      stops[index] = other
      stops[otherIndex] = current
      commit(stops)
    },
  }
})
