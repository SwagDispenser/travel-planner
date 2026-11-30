import { useQuery } from '@tanstack/react-query'
import { destinationRepository } from '../data-access/destination-repository'
import { searchSchema } from '../model/search'

export function useDestinationSearch(query: string) {
  return useQuery({
    queryKey: ['destinations', 'search', query],
    queryFn: ({ signal }) => destinationRepository.search(query, signal),
    enabled: searchSchema.safeParse({ query }).success,
  })
}
