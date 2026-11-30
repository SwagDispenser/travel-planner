import { useMutation, useQueryClient } from '@tanstack/react-query'
import { destinationRepository } from '../../destinations/data-access/destination-repository'
import { useNotificationStore } from '../../../shared/model/notification-store'
import { useItineraryStore } from '../model/itinerary-store'
import type { ItineraryCommand } from '../model/stop'

const successMessages = {
  create: 'Зупинку додано до маршруту.',
  update: 'Зупинку оновлено.',
  remove: 'Зупинку видалено.',
  move: 'Порядок зупинок змінено.',
}

export function useItineraryMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['itinerary', 'write'],
    scope: { id: 'itinerary' },
    networkMode: 'always',
    retry: false,
    mutationFn: async (command: ItineraryCommand) => {
      const store = useItineraryStore.getState()
      if (command.type === 'create') {
        // Confirm that the selected external city still exists before creating a stop.
        const city = await queryClient.fetchQuery({
          queryKey: ['destinations', 'detail', command.destinationId],
          queryFn: ({ signal }) => destinationRepository.getById(command.destinationId, signal),
          staleTime: 0,
          retry: false,
          networkMode: 'always',
        })
        if (!city) throw new Error('Вибране місто більше недоступне. Оберіть інше місто.')
        store.add(command.destinationId, command.values)
      } else if (command.type === 'update') store.update(command.id, command.values)
      else if (command.type === 'remove') store.remove(command.id)
      else store.move(command.id, command.direction)
    },
    onSuccess: (_, command) => useNotificationStore.getState().show(successMessages[command.type]),
  })
}
