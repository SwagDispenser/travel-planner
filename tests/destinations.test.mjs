import assert from 'node:assert/strict'
import { afterEach, mock, test } from 'node:test'
import { destinationRepository } from '../src/features/destinations/data-access/destination-repository.ts'
import { readSearchParams, searchSchema, sortDestinations } from '../src/features/destinations/model/search.ts'
import { HttpError } from '../src/shared/api/http-client.ts'

afterEach(() => mock.restoreAll())

const location = {
  id: 2988507,
  name: 'Париж',
  latitude: 48.85341,
  longitude: 2.3488,
  feature_code: 'PPLC',
  country: 'Франція',
  country_code: 'FR',
  admin1: 'Іль-де-Франс',
  population: 2138551,
  timezone: 'Europe/Paris',
}

function respond(body, status = 200) {
  return mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify(body), { status }))
}

test('repository encodes the query, requests Ukrainian results and maps API fields', async () => {
  const fetchMock = respond({ results: [location] })
  const result = await destinationRepository.search('  Paris, France  ')
  const [url, options] = fetchMock.mock.calls[0].arguments
  assert.equal(url.origin, 'https://geocoding-api.open-meteo.com')
  assert.equal(url.pathname, '/v1/search')
  assert.equal(url.searchParams.get('name'), 'Paris, France')
  assert.equal(url.searchParams.get('count'), '100')
  assert.equal(url.searchParams.get('language'), 'uk')
  assert.ok(options.signal instanceof AbortSignal)
  assert.deepEqual(result, [{
    id: 2988507, name: 'Париж', latitude: 48.85341, longitude: 2.3488,
    country: 'Франція', countryCode: 'FR', region: 'Іль-де-Франс',
    population: 2138551, timezone: 'Europe/Paris',
  }])
})

test('missing metadata remains unknown and non-populated locations are excluded', async () => {
  respond({ results: [
    { id: 1, name: 'Місто', latitude: 0, longitude: 0, feature_code: 'PPL' },
    { id: 2, name: 'Гора', latitude: 0, longitude: 0, feature_code: 'MT' },
  ] })
  const result = await destinationRepository.search('Місто')
  assert.equal(result.length, 1)
  assert.equal(result[0].population, null)
  assert.equal(result[0].country, null)
  assert.equal(result[0].timezone, null)
})

test('an API response without results is an empty search', async () => {
  respond({ generationtime_ms: 0.4 })
  assert.deepEqual(await destinationRepository.search('zzzzzzzz'), [])
})

test('invalid API coordinates are rejected at the data-access boundary', async () => {
  respond({ results: [{ ...location, latitude: 1000 }] })
  await assert.rejects(destinationRepository.search('Paris'), /прочитати список міст/)
})

test('HTTP errors expose a retryable message and status', async () => {
  respond({ error: true }, 429)
  await assert.rejects(destinationRepository.search('Paris'), (error) => {
    assert.ok(error instanceof HttpError)
    assert.equal(error.status, 429)
    assert.match(error.message, /Забагато запитів/)
    return true
  })
})

test('network errors and invalid JSON produce user-readable errors', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async () => { throw new TypeError('Failed to fetch') })
  await assert.rejects(destinationRepository.search('Paris'), /Перевірте інтернет/)
  fetchMock.mock.mockImplementation(async () => new Response('<html>unavailable</html>'))
  await assert.rejects(destinationRepository.search('Paris'), /некоректні дані/)
})

test('cancelling a search aborts the actual HTTP request', async () => {
  const controller = new AbortController()
  mock.method(globalThis, 'fetch', (_url, { signal }) => new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason), { once: true })
  }))
  const request = destinationRepository.search('Paris', controller.signal)
  controller.abort()
  await assert.rejects(request, { name: 'AbortError' })
})

test('validation blocks empty, one-character and oversized searches before fetch', async () => {
  const fetchMock = respond({})
  for (const query of ['', ' ', 'a', 'x'.repeat(101)]) {
    assert.equal(searchSchema.safeParse({ query }).success, false)
    await assert.rejects(destinationRepository.search(query))
  }
  assert.equal(fetchMock.mock.callCount(), 0)
  assert.deepEqual(searchSchema.parse({ query: '  Київ  ' }), { query: 'Київ' })
})

test('URL parameters restore the applied search, sorting and page', () => {
  assert.deepEqual(readSearchParams(new URLSearchParams('q=Paris&sort=population&page=2')), {
    query: 'Paris', sort: 'population', page: 2, isValid: true, error: undefined,
  })
  for (const page of ['-1', '0', '1.5', 'NaN', 'Infinity', '9007199254740992']) {
    const result = readSearchParams(new URLSearchParams({ q: 'Paris', sort: 'unknown', page }))
    assert.equal(result.page, 1)
    assert.equal(result.sort, 'relevance')
  }
  assert.equal(readSearchParams(new URLSearchParams('q=a')).isValid, false)
})

test('sorting keeps API order intact and puts unknown population last', () => {
  const cities = [
    { id: 1, name: 'Ялта', population: null },
    { id: 2, name: 'Київ', population: 100 },
    { id: 3, name: 'Берлін', population: 200 },
    { id: 4, name: 'А', population: 0 },
  ]
  assert.deepEqual(sortDestinations(cities, 'population').map(({ id }) => id), [3, 2, 4, 1])
  assert.deepEqual(sortDestinations(cities, 'name').map(({ id }) => id), [4, 3, 2, 1])
  assert.deepEqual(sortDestinations(cities, 'relevance').map(({ id }) => id), [1, 2, 3, 4])
  assert.deepEqual(cities.map(({ id }) => id), [1, 2, 3, 4])
})
