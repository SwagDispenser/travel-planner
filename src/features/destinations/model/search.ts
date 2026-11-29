import { z } from 'zod'
import type { Destination } from './destination.ts'

export const searchSchema = z.object({
  query: z.string().trim()
    .min(2, 'Введіть щонайменше 2 символи.')
    .max(100, 'Введіть не більше 100 символів.'),
})

export type SearchValues = z.infer<typeof searchSchema>
export type DestinationSort = 'relevance' | 'name' | 'population'
export const PAGE_SIZE = 9

export function readSearchParams(params: URLSearchParams) {
  const query = (params.get('q') ?? '').trim()
  const result = searchSchema.safeParse({ query })
  const rawSort = params.get('sort')
  const sort: DestinationSort = rawSort === 'name' || rawSort === 'population'
    ? rawSort : 'relevance'
  const rawPage = params.get('page') ?? '1'
  const pageNumber = Number(rawPage)
  const page = /^[1-9]\d*$/.test(rawPage) && Number.isSafeInteger(pageNumber)
    ? pageNumber : 1

  return {
    query,
    sort,
    page,
    isValid: result.success,
    error: query && !result.success ? result.error.issues[0]?.message : undefined,
  }
}

export function sortDestinations(destinations: Destination[], sort: DestinationSort) {
  const sorted = [...destinations]
  if (sort === 'name') {
    sorted.sort((a, b) => a.name.localeCompare(b.name, 'uk') || a.id - b.id)
  } else if (sort === 'population') {
    sorted.sort((a, b) => (b.population ?? -1) - (a.population ?? -1) || a.id - b.id)
  }
  return sorted
}
