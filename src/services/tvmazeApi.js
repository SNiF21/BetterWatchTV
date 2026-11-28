const TVMAZE_BASE_URL = (
  import.meta.env.VITE_TVMAZE_BASE_URL || 'https://api.tvmaze.com'
).replace(/\/+$/, '')

/**
 * Normalizes a raw TVmaze show object into the shape expected across BetterWatchTV.
 */
export function normalizeShow(rawShow) {
  if (!rawShow || typeof rawShow !== 'object') {
    return null
  }

  return {
    id: rawShow.id,
    name: rawShow.name || 'Untitled Programme',
    summary: rawShow.summary || '',
    genres: Array.isArray(rawShow.genres) ? rawShow.genres : [],
    rating: rawShow.rating?.average ?? null,
    status: rawShow.status || 'Unknown',
    premiered: rawShow.premiered || null,
    ended: rawShow.ended || null,
    language: rawShow.language || null,
    runtime: rawShow.runtime ?? rawShow.averageRuntime ?? null,
    officialSite: rawShow.officialSite || null,
    schedule: {
      time: rawShow.schedule?.time || '',
      days: Array.isArray(rawShow.schedule?.days) ? rawShow.schedule.days : [],
    },
    networkName: rawShow.network?.name || rawShow.webChannel?.name || null,
    image: rawShow.image
      ? {
          medium: rawShow.image.medium || '',
          original: rawShow.image.original || '',
        }
      : null,
  }
}

/**
 * Normalizes a raw TVmaze episode object.
 */
export function normalizeEpisode(rawEpisode) {
  if (!rawEpisode || typeof rawEpisode !== 'object') {
    return null
  }

  return {
    id: rawEpisode.id,
    name: rawEpisode.name || 'Untitled Episode',
    season: rawEpisode.season ?? 0,
    number: rawEpisode.number ?? null,
    type: rawEpisode.type || 'regular',
    airdate: rawEpisode.airdate || '',
    airstamp: rawEpisode.airstamp || '',
    runtime: rawEpisode.runtime ?? null,
    summary: rawEpisode.summary || '',
  }
}

async function fetchJson(url, { signal } = {}) {
  const response = await fetch(url, { signal })

  if (!response.ok) {
    if (response.status === 404) {
      const notFoundError = new Error('Programme not found in the TVmaze archive.')
      notFoundError.status = 404
      throw notFoundError
    }
    if (response.status === 429) {
      const rateLimitError = new Error(
        'TVmaze rate limit reached. Please wait a moment and try again.',
      )
      rateLimitError.status = 429
      throw rateLimitError
    }
    const httpError = new Error(`TVmaze request failed (HTTP ${response.status}).`)
    httpError.status = response.status
    throw httpError
  }

  return response.json()
}

/**
 * Searches TVmaze shows by query string with AbortController signal support.
 */
export async function searchShows(query, { signal } = {}) {
  const trimmedQuery = typeof query === 'string' ? query.trim() : ''
  if (!trimmedQuery) {
    return []
  }

  const url = `${TVMAZE_BASE_URL}/search/shows?q=${encodeURIComponent(trimmedQuery)}`
  const results = await fetchJson(url, { signal })

  if (!Array.isArray(results)) {
    return []
  }

  return results
    .map((entry) => normalizeShow(entry?.show))
    .filter(Boolean)
}

/**
 * Fetches full show details with embedded episodes from TVmaze.
 */
export async function getShowWithEpisodes(showId, { signal } = {}) {
  if (showId === undefined || showId === null || String(showId).trim() === '') {
    throw new Error('A valid show ID is required.')
  }

  const url = `${TVMAZE_BASE_URL}/shows/${encodeURIComponent(showId)}?embed=episodes`
  const data = await fetchJson(url, { signal })
  const show = normalizeShow(data)

  if (!show) {
    throw new Error('Received an invalid show payload from TVmaze.')
  }

  const rawEpisodes = Array.isArray(data?._embedded?.episodes)
    ? data._embedded.episodes
    : []

  return {
    show,
    episodes: rawEpisodes.map(normalizeEpisode).filter(Boolean),
  }
}
