export type Coordinates = {
  latitude: number
  longitude: number
}

export type ForecastDay = {
  date: string
  condition: string
  temperatureMin: number | null
  temperatureMax: number | null
  precipitationProbability: number | null
}

export type Forecast = {
  timezone: string
  days: ForecastDay[]
}
