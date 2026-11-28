import { WATCHLIST_SCHEMA_VERSION } from '../services/storageService'
import { WATCHLIST_STATUSES } from './watchlistReducer'

function isPlainObject(value) {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value))
}

/**
 * Validates an imported watchlist backup (JSON string or parsed object) against
 * BetterWatchTV's strict schema before updating application state.
 */
export function validateImportPayload(input) {
  let parsed = input

  if (typeof input === 'string') {
    const trimmed = input.trim()
    if (!trimmed) {
      return {
        valid: false,
        data: null,
        errors: ['Backup input is empty. Paste JSON or upload a .json file.'],
      }
    }

    try {
      parsed = JSON.parse(trimmed)
    } catch {
      return {
        valid: false,
        data: null,
        errors: ['Invalid JSON syntax. Please check the backup file and try again.'],
      }
    }
  }

  if (!isPlainObject(parsed)) {
    return {
      valid: false,
      data: null,
      errors: ['Backup root must be a JSON object.'],
    }
  }

  const errors = []

  if (parsed.version !== WATCHLIST_SCHEMA_VERSION) {
    errors.push(
      `Unsupported or missing backup version (expected ${WATCHLIST_SCHEMA_VERSION}).`,
    )
  }

  if (!isPlainObject(parsed.entries)) {
    errors.push('Backup must contain an "entries" object.')
    return { valid: false, data: null, errors }
  }

  const normalizedEntries = {}

  for (const [key, entry] of Object.entries(parsed.entries)) {
    if (!isPlainObject(entry)) {
      errors.push(`Entry "${key}" must be an object.`)
      continue
    }

    if (!Number.isInteger(entry.id) || entry.id <= 0) {
      errors.push(`Entry "${key}" must have a positive integer "id".`)
    } else if (String(entry.id) !== key) {
      errors.push(`Entry key "${key}" does not match entry id "${entry.id}".`)
    }

    if (typeof entry.name !== 'string' || !entry.name.trim()) {
      errors.push(`Entry "${key}" is missing a valid show "name".`)
    }

    if (!WATCHLIST_STATUSES.includes(entry.listStatus)) {
      errors.push(
        `Entry "${key}" has invalid listStatus "${entry.listStatus}". Allowed: ${WATCHLIST_STATUSES.join(', ')}.`,
      )
    }

    if (
      !Array.isArray(entry.watchedEpisodeIds) ||
      !entry.watchedEpisodeIds.every((epId) => Number.isInteger(epId) && epId > 0)
    ) {
      errors.push(
        `Entry "${key}" must have a "watchedEpisodeIds" array of positive integers.`,
      )
    }

    if (
      !Number.isInteger(entry.totalAiredCount) ||
      entry.totalAiredCount < 0
    ) {
      errors.push(
        `Entry "${key}" must have a non-negative integer "totalAiredCount".`,
      )
    }

    if (
      entry.genres !== undefined &&
      (!Array.isArray(entry.genres) ||
        !entry.genres.every((genre) => typeof genre === 'string'))
    ) {
      errors.push(`Entry "${key}" has an invalid "genres" list.`)
    }

    if (errors.length === 0) {
      normalizedEntries[key] = {
        id: entry.id,
        name: entry.name.trim(),
        image:
          isPlainObject(entry.image) &&
          (typeof entry.image.medium === 'string' ||
            typeof entry.image.original === 'string')
            ? {
                medium: entry.image.medium || '',
                original: entry.image.original || '',
              }
            : null,
        genres: Array.isArray(entry.genres) ? [...entry.genres] : [],
        rating: typeof entry.rating === 'number' ? entry.rating : null,
        status: typeof entry.status === 'string' ? entry.status : 'Unknown',
        totalAiredCount: entry.totalAiredCount,
        listStatus: entry.listStatus,
        watchedEpisodeIds: Array.from(new Set(entry.watchedEpisodeIds)),
        updatedAt:
          typeof entry.updatedAt === 'string'
            ? entry.updatedAt
            : new Date().toISOString(),
      }
    }
  }

  if (errors.length > 0) {
    return { valid: false, data: null, errors }
  }

  return {
    valid: true,
    data: {
      version: WATCHLIST_SCHEMA_VERSION,
      entries: normalizedEntries,
    },
    errors: [],
  }
}

/**
 * Formats the watchlist state as pretty-printed JSON for download export.
 */
export function serializeWatchlistExport(watchlistState) {
  return JSON.stringify(watchlistState, null, 2)
}

/**
 * Generates the timestamped backup filename: betterwatchtv-backup-YYYY-MM-DD.json
 */
export function buildExportFilename(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `betterwatchtv-backup-${year}-${month}-${day}.json`
}
