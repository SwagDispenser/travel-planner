import assert from 'node:assert/strict'
import { afterEach, mock, test } from 'node:test'
import { weatherRepository } from '../src/features/weather/data-access/weather-repository.ts'

afterEach(() => mock.restoreAll())

const coordinates = { latitude: 48.85341, longitude: 2.3488 }

function response() {
  return {
    timezone: 'Europe/Paris',
    daily_units: { time: 'iso8601', weather_code: 'wmo code', temperature_2m_min: '°C', temperature_2m_max: '°C', precipitation_probability_max: '%' },
    daily: {
      time: ['2026-11-29', '2026-11-30'],
      weather_code: [61, 0],
      temperature_2m_min: [3.6, 0],
      temperature_2m_max: [9, 7],
      precipitation_probability_max: [100, 0],
    },
  }
}

function respond(body) {
  return mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify(body)))
}

test('weather is requested for the city coordinates in Celsius and local time', async () => {
  const fetchMock = respond(response())
  const forecast = await weatherRepository.getForecast(coordinates)
  const [url, options] = fetchMock.mock.calls[0].arguments
  assert.equal(url.origin, 'https://api.open-meteo.com')
  assert.equal(url.searchParams.get('latitude'), '48.85341')
  assert.equal(url.searchParams.get('longitude'), '2.3488')
  assert.equal(url.searchParams.get('timezone'), 'auto')
  assert.equal(url.searchParams.get('temperature_unit'), 'celsius')
  assert.equal(url.searchParams.get('forecast_days'), '7')
  assert.ok(options.signal instanceof AbortSignal)
  assert.equal(forecast.timezone, 'Europe/Paris')
  assert.deepEqual(forecast.days, [
    { date: '2026-11-29', condition: 'Слабкий дощ', temperatureMin: 3.6, temperatureMax: 9, precipitationProbability: 100 },
    { date: '2026-11-30', condition: 'Ясно', temperatureMin: 0, temperatureMax: 7, precipitationProbability: 0 },
  ])
})

test('missing readings stay null, unknown weather codes have a fallback', async () => {
  const data = response()
  data.daily.weather_code = [null, 999]
  data.daily.temperature_2m_min = [null, -3]
  data.daily.temperature_2m_max = [null, 0]
  data.daily.precipitation_probability_max = [null, 0]
  respond(data)
  const forecast = await weatherRepository.getForecast(coordinates)
  assert.deepEqual(forecast.days[0], {
    date: '2026-11-29', condition: 'Немає даних', temperatureMin: null, temperatureMax: null, precipitationProbability: null,
  })
  assert.equal(forecast.days[1].condition, 'Невідомі погодні умови')
  assert.equal(forecast.days[1].temperatureMin, -3)
  assert.equal(forecast.days[1].temperatureMax, 0)
})

test('mismatched daily arrays cannot silently attach readings to the wrong day', async () => {
  const data = response()
  data.daily.temperature_2m_max.pop()
  respond(data)
  await assert.rejects(weatherRepository.getForecast(coordinates), /прочитати прогноз/)
})

test('invalid units and dates are rejected instead of displayed incorrectly', async () => {
  const data = response()
  data.daily_units.temperature_2m_max = '°F'
  const fetchMock = respond(data)
  await assert.rejects(weatherRepository.getForecast(coordinates), /прочитати прогноз/)
  const invalidDate = response()
  invalidDate.daily.time[0] = '2026-02-31'
  fetchMock.mock.mockImplementation(async () => new Response(JSON.stringify(invalidDate)))
  await assert.rejects(weatherRepository.getForecast(coordinates), /прочитати прогноз/)
})

test('empty daily arrays produce an empty forecast', async () => {
  const data = response()
  for (const key of Object.keys(data.daily)) data.daily[key] = []
  respond(data)
  assert.deepEqual(await weatherRepository.getForecast(coordinates), { timezone: 'Europe/Paris', days: [] })
})

test('invalid coordinates never reach the weather API; zero coordinates are valid', async () => {
  const fetchMock = respond(response())
  for (const invalid of [{ latitude: 91, longitude: 0 }, { latitude: 0, longitude: -181 }, { latitude: NaN, longitude: 0 }]) {
    await assert.rejects(weatherRepository.getForecast(invalid))
  }
  assert.equal(fetchMock.mock.callCount(), 0)
  await weatherRepository.getForecast({ latitude: 0, longitude: 0 })
  assert.equal(fetchMock.mock.callCount(), 1)
})

test('forecast requests can be cancelled when leaving the details page', async () => {
  const controller = new AbortController()
  mock.method(globalThis, 'fetch', (_url, { signal }) => new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason), { once: true })
  }))
  const request = weatherRepository.getForecast(coordinates, controller.signal)
  controller.abort()
  await assert.rejects(request, { name: 'AbortError' })
})
