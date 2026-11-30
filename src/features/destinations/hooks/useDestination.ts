import { useQuery } from '@tanstack/react-query'
import { destinationRepository } from '../data-access/destination-repository'

export function useDestination(id: number | null) {
  return useQuery({
    queryKey: ['destinations', 'detail', id],
    queryFn: ({ signal }) => {
      if (id === null) throw new Error('Некоректний ідентифікатор міста.')
      return destinationRepository.getById(id, signal)
    },
    enabled: id !== null,
  })
}
