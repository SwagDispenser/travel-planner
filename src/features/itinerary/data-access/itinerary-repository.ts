import { z } from 'zod'
import { stopSchema } from '../model/stop'
import type { ItineraryStop } from '../model/stop'

const STORAGE_KEY = 'travel-planner-itinerary'
const storedSchema = z.object({
  version: z.literal(1),
  stops: z.array(stopSchema).refine((stops) => new Set(stops.map(({ id }) => id)).size === stops.length),
})

// This repository stores a client-owned entity; external cities stay in Query.
export const itineraryRepository = {
  getAll(): ItineraryStop[] {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      return raw === null ? [] : storedSchema.parse(JSON.parse(raw)).stops
    } catch {
      throw new Error('Не вдалося відновити маршрут із браузера. Ви можете створити його заново.')
    }
  },
  saveAll(stops: ItineraryStop[]): void {
    const value = storedSchema.parse({ version: 1, stops })
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    } catch {
      throw new Error('Не вдалося зберегти маршрут у браузері. Перевірте доступ до сховища та спробуйте ще раз. Зміни не застосовано.')
    }
  },
}
