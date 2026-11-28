export const WATCHLIST_STORAGE_KEY = 'betterwatchtv_watchlist'
export const WATCHLIST_SCHEMA_VERSION = 1

export function createEmptyWatchlistState() {
  return {
    version: WATCHLIST_SCHEMA_VERSION,
    entries: {},
  }
}

/**
 * Loads the persisted watchlist safely from localStorage.
 * Falls back to an empty watchlist state if storage is unavailable or corrupted.
 */
export function loadWatchlist() {
  try {
    const raw = window.localStorage.getItem(WATCHLIST_STORAGE_KEY)
    if (!raw) {
      return createEmptyWatchlistState()
    }

    const parsed = JSON.parse(raw)
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      Array.isArray(parsed) ||
      !parsed.entries ||
      typeof parsed.entries !== 'object' ||
      Array.isArray(parsed.entries)
    ) {
      return createEmptyWatchlistState()
    }

    return {
      version: WATCHLIST_SCHEMA_VERSION,
      entries: parsed.entries,
    }
  } catch {
    return createEmptyWatchlistState()
  }
}

/**
 * Persists the watchlist state to localStorage safely.
 */
export function saveWatchlist(watchlistState) {
  try {
    window.localStorage.setItem(
      WATCHLIST_STORAGE_KEY,
      JSON.stringify(watchlistState),
    )
    return true
  } catch {
    return false
  }
}

/**
 * Removes the persisted watchlist key from localStorage.
 */
export function clearWatchlistStorage() {
  try {
    window.localStorage.removeItem(WATCHLIST_STORAGE_KEY)
    return true
  } catch {
    return false
  }
}
