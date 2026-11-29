import { useQuery } from '@tanstack/react-query'
import { weatherRepository } from '../data-access/weather-repository'
import type { Coordinates } from '../model/forecast'

export function useForecast({ latitude, longitude }: Coordinates) {
  return useQuery({
    queryKey: ['weather', 'forecast', latitude, longitude],
    queryFn: ({ signal }) => weatherRepository.getForecast({ latitude, longitude }, signal),
  })
}
