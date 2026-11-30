import { z } from 'zod'
import { getJson, HttpError } from '../../../shared/api/http-client.ts'
import type { Destination } from '../model/destination.ts'
import { destinationIdSchema } from '../model/destination-id.ts'
import { searchSchema } from '../model/search.ts'

const locationSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  feature_code: z.string(),
  country: z.string().optional(),
  country_code: z.string().optional(),
  admin1: z.string().optional(),
  population: z.number().nonnegative().optional(),
  timezone: z.string().optional(),
})

const searchResponseSchema = z.object({
  results: z.array(locationSchema).optional().default([]),
})

function toDestination(location: z.infer<typeof locationSchema>): Destination {
  return {
    id: location.id,
    name: location.name,
    country: location.country || null,
    countryCode: location.country_code || null,
    region: location.admin1 || null,
    latitude: location.latitude,
    longitude: location.longitude,
    population: location.population ?? null,
    timezone: location.timezone || null,
  }
}

export interface DestinationRepository {
  search(query: string, signal?: AbortSignal): Promise<Destination[]>
  getById(id: number, signal?: AbortSignal): Promise<Destination | null>
}

export const destinationRepository: DestinationRepository = {
  async search(query, signal) {
    const values = searchSchema.parse({ query })
    const url = new URL('https://geocoding-api.open-meteo.com/v1/search')
    url.search = new URLSearchParams({
      name: values.query,
      count: '100',
      language: 'uk',
      format: 'json',
    }).toString()

    const response = searchResponseSchema.safeParse(await getJson(url, signal))
    if (!response.success) {
      throw new Error('Не вдалося прочитати список міст. Спробуйте ще раз.')
    }

    // GeoNames P codes identify populated places, excluding mountains, etc.
    return response.data.results
      .filter((location) => location.feature_code.startsWith('P'))
      .map(toDestination)
  },

  async getById(id, signal) {
    const validId = destinationIdSchema.parse(id)
    const url = new URL('https://geocoding-api.open-meteo.com/v1/get')
    url.search = new URLSearchParams({ id: String(validId), language: 'uk' }).toString()

    let data: unknown
    try {
      data = await getJson(url, signal)
    } catch (error) {
      // The get endpoint returns 400 for a valid but nonexistent GeoNames ID.
      if (error instanceof HttpError && (error.status === 400 || error.status === 404)) return null
      throw error
    }

    const result = locationSchema.safeParse(data)
    if (!result.success || result.data.id !== validId) {
      throw new Error('Не вдалося прочитати дані міста. Спробуйте ще раз.')
    }
    if (!result.data.feature_code.startsWith('P')) return null
    return toDestination(result.data)
  },
}
