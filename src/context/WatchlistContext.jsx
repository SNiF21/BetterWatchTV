import { useCallback, useEffect, useMemo, useReducer } from 'react'
import { loadWatchlist, saveWatchlist } from '../services/storageService'
import {
  WATCHLIST_ACTIONS,
  WATCHLIST_STATUSES,
  watchlistReducer,
} from '../utils/watchlistReducer'
import { WatchlistStateContext } from './watchlistStateContext'

export function WatchlistProvider({ children }) {
  const [state, dispatch] = useReducer(watchlistReducer, undefined, loadWatchlist)

  useEffect(() => {
    saveWatchlist(state)
  }, [state])

  const setShowStatus = useCallback((show, listStatus, totalAiredCount) => {
    dispatch({
      type: WATCHLIST_ACTIONS.SET_SHOW_STATUS,
      payload: { show, listStatus, totalAiredCount },
    })
  }, [])

  const removeShow = useCallback((showId) => {
    dispatch({
      type: WATCHLIST_ACTIONS.REMOVE_SHOW,
      payload: { showId },
    })
  }, [])

  const toggleEpisode = useCallback((show, episodeId, eligibleEpisodeIds) => {
    dispatch({
      type: WATCHLIST_ACTIONS.TOGGLE_EPISODE,
      payload: { show, episodeId, eligibleEpisodeIds },
    })
  }, [])

  const setSeasonWatched = useCallback(
    (show, seasonEpisodeIds, watched, eligibleEpisodeIds) => {
      dispatch({
        type: WATCHLIST_ACTIONS.SET_SEASON_WATCHED,
        payload: { show, seasonEpisodeIds, watched, eligibleEpisodeIds },
      })
    },
    [],
  )

  const syncShowMetadata = useCallback((show, totalAiredCount) => {
    dispatch({
      type: WATCHLIST_ACTIONS.SYNC_SHOW_METADATA,
      payload: { show, totalAiredCount },
    })
  }, [])

  const importWatchlist = useCallback((watchlist) => {
    dispatch({
      type: WATCHLIST_ACTIONS.IMPORT_WATCHLIST,
      payload: { watchlist },
    })
  }, [])

  const getShowEntry = useCallback(
    (showId) => state.entries[String(showId)] || null,
    [state.entries],
  )

  const entriesList = useMemo(() => Object.values(state.entries), [state.entries])

  const countsByStatus = useMemo(() => {
    const counts = { total: entriesList.length }
    for (const status of WATCHLIST_STATUSES) {
      counts[status] = 0
    }
    for (const entry of entriesList) {
      if (entry.listStatus in counts) {
        counts[entry.listStatus] += 1
      }
    }
    return counts
  }, [entriesList])

  const contextValue = useMemo(
    () => ({
      watchlist: state,
      entries: state.entries,
      entriesList,
      countsByStatus,
      getShowEntry,
      setShowStatus,
      removeShow,
      toggleEpisode,
      setSeasonWatched,
      syncShowMetadata,
      importWatchlist,
      dispatch,
    }),
    [
      state,
      entriesList,
      countsByStatus,
      getShowEntry,
      setShowStatus,
      removeShow,
      toggleEpisode,
      setSeasonWatched,
      syncShowMetadata,
      importWatchlist,
    ],
  )

  return (
    <WatchlistStateContext.Provider value={contextValue}>
      {children}
    </WatchlistStateContext.Provider>
  )
}
