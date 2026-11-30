import { z } from 'zod'
import { destinationIdSchema } from '../../destinations/model/destination-id'

export const stopValuesSchema = z.object({
  title: z.string().trim().min(2, 'Назва має містити щонайменше 2 символи.').max(80, 'Не більше 80 символів.'),
  startDate: z.iso.date({ error: 'Вкажіть коректну дату прибуття.' }),
  endDate: z.iso.date({ error: 'Вкажіть коректну дату від’їзду.' }),
  notes: z.string().trim().max(1000, 'Нотатки мають містити не більше 1000 символів.'),
}).refine(({ startDate, endDate }) => endDate >= startDate, {
  path: ['endDate'], message: 'Дата від’їзду не може бути раніше дати прибуття.',
})

export const stopSchema = stopValuesSchema.safeExtend({
  id: z.uuid(),
  destinationId: destinationIdSchema,
})

export type StopValues = z.infer<typeof stopValuesSchema>
export type ItineraryStop = z.infer<typeof stopSchema>

export type ItineraryCommand =
  | { type: 'create'; destinationId: number; values: StopValues }
  | { type: 'update'; id: string; values: StopValues }
  | { type: 'remove'; id: string }
  | { type: 'move'; id: string; direction: -1 | 1 }

export function formatStopDate(date: string) {
  return new Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${date}T12:00:00Z`))
}
