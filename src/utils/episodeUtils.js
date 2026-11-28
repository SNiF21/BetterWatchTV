/**
 * Pure episode filtering, grouping, formatting, and progress helpers.
 */

export function isRegularEpisode(episode) {
  return Boolean(
    episode &&
      episode.type === 'regular' &&
      episode.number !== null &&
      episode.number !== undefined,
  )
}

function toTimestampMs(value) {
  return value instanceof Date ? value.getTime() : Number(value)
}

export function parseEpisodeAirTimeMs(episode) {
  if (!episode) {
    return null
  }

  const rawDate = episode.airstamp || episode.airdate
  if (!rawDate || typeof rawDate !== 'string') {
    return null
  }

  const parsedMs = Date.parse(rawDate)
  return Number.isNaN(parsedMs) ? null : parsedMs
}

/**
 * Returns true only for regular episodes whose air date/timestamp exists
 * and is not strictly in the future relative to `now`.
 */
export function isEligibleAiredEpisode(episode, now = new Date()) {
  if (!isRegularEpisode(episode)) {
    return false
  }

  const airMs = parseEpisodeAirTimeMs(episode)
  if (airMs === null) {
    return false
  }

  const nowMs = toTimestampMs(now)
  return airMs <= nowMs
}

function compareEpisodes(a, b) {
  const seasonDiff = (a.season ?? 0) - (b.season ?? 0)
  if (seasonDiff !== 0) {
    return seasonDiff
  }
  return (a.number ?? 0) - (b.number ?? 0)
}

/**
 * Filters an episode list to eligible aired regular episodes, sorted by season and episode number.
 */
export function getEligibleAiredEpisodes(episodes = [], now = new Date()) {
  if (!Array.isArray(episodes)) {
    return []
  }

  return episodes
    .filter((episode) => isEligibleAiredEpisode(episode, now))
    .sort(compareEpisodes)
}

/**
 * Counts excluded special and unaired episodes so the UI can inform the viewer.
 */
export function summarizeExcludedEpisodes(episodes = [], now = new Date()) {
  if (!Array.isArray(episodes)) {
    return { specialsCount: 0, unairedCount: 0, totalExcluded: 0 }
  }

  let specialsCount = 0
  let unairedCount = 0
  const nowMs = toTimestampMs(now)

  for (const episode of episodes) {
    if (!isRegularEpisode(episode)) {
      specialsCount += 1
      continue
    }

    const airMs = parseEpisodeAirTimeMs(episode)
    if (airMs === null || airMs > nowMs) {
      unairedCount += 1
    }
  }

  return {
    specialsCount,
    unairedCount,
    totalExcluded: specialsCount + unairedCount,
  }
}

/**
 * Groups an array of episodes into sorted season buckets without mutating input.
 */
export function groupEpisodesBySeason(episodes = []) {
  if (!Array.isArray(episodes) || episodes.length === 0) {
    return []
  }

  const bySeason = new Map()

  for (const episode of episodes) {
    const seasonNumber = Number(episode.season ?? 0)
    if (!bySeason.has(seasonNumber)) {
      bySeason.set(seasonNumber, [])
    }
    bySeason.get(seasonNumber).push(episode)
  }

  return Array.from(bySeason.entries())
    .sort(([seasonA], [seasonB]) => seasonA - seasonB)
    .map(([season, seasonEpisodes]) => ({
      season,
      episodes: [...seasonEpisodes].sort(compareEpisodes),
    }))
}

/**
 * Computes aired watch progress across a list of eligible episodes (or episode IDs).
 */
export function calculateProgress(watchedEpisodeIds = [], eligibleEpisodes = []) {
  const eligibleIds = Array.isArray(eligibleEpisodes)
    ? eligibleEpisodes.map((item) =>
        typeof item === 'object' && item !== null ? item.id : item,
      )
    : []

  const totalAired = eligibleIds.length
  if (totalAired === 0) {
    return { watchedAiredCount: 0, totalAired: 0, percentage: 0 }
  }

  const watchedSet = new Set(
    Array.isArray(watchedEpisodeIds) ? watchedEpisodeIds : [],
  )
  let watchedAiredCount = 0

  for (const id of eligibleIds) {
    if (watchedSet.has(id)) {
      watchedAiredCount += 1
    }
  }

  const percentage = Math.round((watchedAiredCount / totalAired) * 100)
  return { watchedAiredCount, totalAired, percentage }
}

/**
 * Formats season and episode numbers into standard monospace code (e.g., S01E04).
 */
export function formatEpisodeCode(season, number) {
  const s = String(season ?? 0).padStart(2, '0')
  const e = String(number ?? 0).padStart(2, '0')
  return `S${s}E${e}`
}
