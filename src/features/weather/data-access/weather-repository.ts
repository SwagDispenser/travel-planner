import { z } from 'zod'
import { getJson } from '../../../shared/api/http-client.ts'
import type { Coordinates, Forecast } from '../model/forecast.ts'
import { describeWeather } from './weather-codes.ts'

const coordinatesSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
})

const dailySchema = z.object({
  time: z.array(z.iso.date()),
  weather_code: z.array(z.number().int().nonnegative().nullable()),
  temperature_2m_min: z.array(z.number().nullable()),
  temperature_2m_max: z.array(z.number().nullable()),
  precipitation_probability_max: z.array(z.number().min(0).max(100).nullable()),
}).refine((daily) => [
  daily.weather_code,
  daily.temperature_2m_min,
  daily.temperature_2m_max,
  daily.precipitation_probability_max,
].every((values) => values.length === daily.time.length), {
  message: 'Daily weather arrays must have matching lengths.',
})

const forecastSchema = z.object({
  timezone: z.string().min(1),
  daily_units: z.object({
    time: z.literal('iso8601'),
    temperature_2m_min: z.literal('°C'),
    temperature_2m_max: z.literal('°C'),
    precipitation_probability_max: z.literal('%'),
  }),
  daily: dailySchema,
})

export interface WeatherRepository {
  getForecast(coordinates: Coordinates, signal?: AbortSignal): Promise<Forecast>
}

export const weatherRepository: WeatherRepository = {
  async getForecast(coordinates, signal) {
    const { latitude, longitude } = coordinatesSchema.parse(coordinates)
    const url = new URL('https://api.open-meteo.com/v1/forecast')
    url.search = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      daily: 'weather_code,temperature_2m_min,temperature_2m_max,precipitation_probability_max',
      timezone: 'auto',
      forecast_days: '7',
      temperature_unit: 'celsius',
    }).toString()

    const result = forecastSchema.safeParse(await getJson(url, signal))
    if (!result.success) {
      throw new Error('Не вдалося прочитати прогноз погоди. Спробуйте ще раз.')
    }
    const { daily, timezone } = result.data
    return {
      timezone,
      days: daily.time.map((date, index) => ({
        date,
        condition: describeWeather(daily.weather_code[index]),
        temperatureMin: daily.temperature_2m_min[index] ?? null,
        temperatureMax: daily.temperature_2m_max[index] ?? null,
        precipitationProbability: daily.precipitation_probability_max[index] ?? null,
      })),
    }
  },
}
