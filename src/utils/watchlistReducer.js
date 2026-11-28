import { createEmptyWatchlistState, WATCHLIST_SCHEMA_VERSION } from '../services/storageService'

export const WATCHLIST_STATUSES = ['Planning', 'Watching', 'Completed', 'Dropped']

export const WATCHLIST_ACTIONS = {
  SET_SHOW_STATUS: 'SET_SHOW_STATUS',
  REMOVE_SHOW: 'REMOVE_SHOW',
  TOGGLE_EPISODE: 'TOGGLE_EPISODE',
  SET_SEASON_WATCHED: 'SET_SEASON_WATCHED',
  SYNC_SHOW_METADATA: 'SYNC_SHOW_METADATA',
  IMPORT_WATCHLIST: 'IMPORT_WATCHLIST',
}

function buildShowSnapshot(show, totalAiredCount, updatedAt) {
  return {
    id: show.id,
    name: show.name || 'Untitled Programme',
    image: show.image
      ? {
          medium: show.image.medium || '',
          original: show.image.original || '',
        }
      : null,
    genres: Array.isArray(show.genres) ? [...show.genres] : [],
    rating: show.rating ?? null,
    status: show.status || 'Unknown',
    totalAiredCount,
    updatedAt,
  }
}

function countWatchedInEligible(watchedIds, eligibleEpisodeIds) {
  if (!Array.isArray(eligibleEpisodeIds) || eligibleEpisodeIds.length === 0) {
    return 0
  }

  const watchedSet = new Set(watchedIds)
  let count = 0
  for (const id of eligibleEpisodeIds) {
    if (watchedSet.has(id)) {
      count += 1
    }
  }
  return count
}

function resolveStatusAfterEpisodeUpdate({
  currentStatus,
  watchedAiredCount,
  totalAired,
  isMarkingWatched,
}) {
  if (totalAired > 0 && watchedAiredCount === totalAired) {
    return 'Completed'
  }

  if (isMarkingWatched) {
    if (!currentStatus || currentStatus === 'Planning') {
      return 'Watching'
    }
    return currentStatus
  }

  if (currentStatus === 'Completed' && watchedAiredCount < totalAired) {
    return 'Watching'
  }

  if (currentStatus === 'Watching' && watchedAiredCount === 0) {
    return 'Watching'
  }

  return currentStatus || 'Watching'
}

function applyEpisodeChange(state, { show, nextWatchedIds, eligibleEpisodeIds, isMarkingWatched, now }) {
  if (!show || show.id === undefined || show.id === null) {
    return state
  }

  const key = String(show.id)
  const existingEntry = state.entries[key]
  const totalAired = eligibleEpisodeIds.length
  const watchedAiredCount = countWatchedInEligible(nextWatchedIds, eligibleEpisodeIds)
  const updatedAt = (now instanceof Date ? now : new Date(now)).toISOString()

  const listStatus = resolveStatusAfterEpisodeUpdate({
    currentStatus: existingEntry?.listStatus,
    watchedAiredCount,
    totalAired,
    isMarkingWatched,
  })

  const nextEntry = {
    ...buildShowSnapshot(show, totalAired, updatedAt),
    listStatus,
    watchedEpisodeIds: nextWatchedIds,
  }

  return {
    ...state,
    version: WATCHLIST_SCHEMA_VERSION,
    entries: {
      ...state.entries,
      [key]: nextEntry,
    },
  }
}

/**
 * Pure immutable reducer managing watchlist entries and automatic status transitions.
 */
export function watchlistReducer(state = createEmptyWatchlistState(), action) {
  if (!action || !action.type) {
    return state
  }

  switch (action.type) {
    case WATCHLIST_ACTIONS.SET_SHOW_STATUS: {
      const { show, listStatus, totalAiredCount, now = new Date() } = action.payload || {}
      if (!show || show.id === undefined || show.id === null) {
        return state
      }

      const key = String(show.id)
      if (!listStatus || listStatus === 'Not Tracked') {
        if (!(key in state.entries)) {
          return state
        }
        const nextEntries = { ...state.entries }
        delete nextEntries[key]
        return {
          ...state,
          version: WATCHLIST_SCHEMA_VERSION,
          entries: nextEntries,
        }
      }

      if (!WATCHLIST_STATUSES.includes(listStatus)) {
        return state
      }

      const existingEntry = state.entries[key]
      const resolvedTotalAired =
        typeof totalAiredCount === 'number' && totalAiredCount >= 0
          ? totalAiredCount
          : existingEntry?.totalAiredCount ?? 0
      const updatedAt = (now instanceof Date ? now : new Date(now)).toISOString()

      const nextEntry = {
        ...buildShowSnapshot(show, resolvedTotalAired, updatedAt),
        listStatus,
        // Preserves watchedEpisodeIds intact (including when manually moving to Dropped)
        watchedEpisodeIds: existingEntry
          ? [...existingEntry.watchedEpisodeIds]
          : [],
      }

      return {
        ...state,
        version: WATCHLIST_SCHEMA_VERSION,
        entries: {
          ...state.entries,
          [key]: nextEntry,
        },
      }
    }

    case WATCHLIST_ACTIONS.REMOVE_SHOW: {
      const { showId } = action.payload || {}
      const key = String(showId)
      if (!(key in state.entries)) {
        return state
      }

      const nextEntries = { ...state.entries }
      delete nextEntries[key]

      return {
        ...state,
        version: WATCHLIST_SCHEMA_VERSION,
        entries: nextEntries,
      }
    }

    case WATCHLIST_ACTIONS.TOGGLE_EPISODE: {
      const {
        show,
        episodeId,
        eligibleEpisodeIds = [],
        now = new Date(),
      } = action.payload || {}

      if (!show || show.id === undefined || episodeId === undefined) {
        return state
      }

      const key = String(show.id)
      const currentIds = state.entries[key]?.watchedEpisodeIds || []
      const alreadyWatched = currentIds.includes(episodeId)
      const nextWatchedIds = alreadyWatched
        ? currentIds.filter((id) => id !== episodeId)
        : [...currentIds, episodeId]

      return applyEpisodeChange(state, {
        show,
        nextWatchedIds,
        eligibleEpisodeIds,
        isMarkingWatched: !alreadyWatched,
        now,
      })
    }

    case WATCHLIST_ACTIONS.SET_SEASON_WATCHED: {
      const {
        show,
        seasonEpisodeIds = [],
        watched,
        eligibleEpisodeIds = [],
        now = new Date(),
      } = action.payload || {}

      if (!show || show.id === undefined) {
        return state
      }

      const key = String(show.id)
      const currentIds = state.entries[key]?.watchedEpisodeIds || []
      const seasonSet = new Set(seasonEpisodeIds)

      const nextWatchedIds = watched
        ? Array.from(new Set([...currentIds, ...seasonEpisodeIds]))
        : currentIds.filter((id) => !seasonSet.has(id))

      return applyEpisodeChange(state, {
        show,
        nextWatchedIds,
        eligibleEpisodeIds,
        isMarkingWatched: Boolean(watched),
        now,
      })
    }

    case WATCHLIST_ACTIONS.SYNC_SHOW_METADATA: {
      const { show, totalAiredCount, now = new Date() } = action.payload || {}
      if (!show || show.id === undefined) {
        return state
      }

      const key = String(show.id)
      const existingEntry = state.entries[key]
      if (!existingEntry) {
        return state
      }

      const resolvedTotalAired =
        typeof totalAiredCount === 'number' && totalAiredCount >= 0
          ? totalAiredCount
          : existingEntry.totalAiredCount
      const updatedAt = (now instanceof Date ? now : new Date(now)).toISOString()

      return {
        ...state,
        version: WATCHLIST_SCHEMA_VERSION,
        entries: {
          ...state.entries,
          [key]: {
            ...buildShowSnapshot(show, resolvedTotalAired, updatedAt),
            listStatus: existingEntry.listStatus,
            watchedEpisodeIds: [...existingEntry.watchedEpisodeIds],
          },
        },
      }
    }

    case WATCHLIST_ACTIONS.IMPORT_WATCHLIST: {
      const { watchlist } = action.payload || {}
      if (!watchlist || typeof watchlist !== 'object' || !watchlist.entries) {
        return state
      }

      const clonedEntries = {}
      for (const [key, entry] of Object.entries(watchlist.entries)) {
        clonedEntries[key] = {
          ...entry,
          genres: Array.isArray(entry.genres) ? [...entry.genres] : [],
          watchedEpisodeIds: Array.isArray(entry.watchedEpisodeIds)
            ? [...entry.watchedEpisodeIds]
            : [],
          image: entry.image ? { ...entry.image } : null,
        }
      }

      return {
        version: WATCHLIST_SCHEMA_VERSION,
        entries: clonedEntries,
      }
    }

    default:
      return state
  }
}
