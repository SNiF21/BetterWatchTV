import { describe, expect, it } from 'vitest'
import { createEmptyWatchlistState } from '../services/storageService'
import { WATCHLIST_ACTIONS, watchlistReducer } from '../utils/watchlistReducer'

const SAMPLE_SHOW = {
  id: 169,
  name: 'Breaking Bad',
  genres: ['Drama', 'Crime'],
  rating: 9.2,
  status: 'Ended',
  image: {
    medium: 'https://static.tvmaze.com/uploads/images/medium_portrait/501/1253519.jpg',
    original: 'https://static.tvmaze.com/uploads/images/original_untouched/501/1253519.jpg',
  },
}

const ELIGIBLE_IDS = [101, 102, 103]

describe('watchlistReducer', () => {
  it('automatically transitions untracked and Planning shows to Watching when checking an episode', () => {
    const initialState = createEmptyWatchlistState()

    const fromUntracked = watchlistReducer(initialState, {
      type: WATCHLIST_ACTIONS.TOGGLE_EPISODE,
      payload: {
        show: SAMPLE_SHOW,
        episodeId: 101,
        eligibleEpisodeIds: ELIGIBLE_IDS,
        now: new Date('2026-11-30T10:00:00Z'),
      },
    })

    expect(fromUntracked.entries['169'].listStatus).toBe('Watching')
    expect(fromUntracked.entries['169'].watchedEpisodeIds).toEqual([101])
    expect(fromUntracked.entries['169'].totalAiredCount).toBe(3)
    expect(initialState.entries).toEqual({})

    const plannedState = watchlistReducer(initialState, {
      type: WATCHLIST_ACTIONS.SET_SHOW_STATUS,
      payload: {
        show: SAMPLE_SHOW,
        listStatus: 'Planning',
        totalAiredCount: 3,
      },
    })

    const fromPlanning = watchlistReducer(plannedState, {
      type: WATCHLIST_ACTIONS.TOGGLE_EPISODE,
      payload: {
        show: SAMPLE_SHOW,
        episodeId: 102,
        eligibleEpisodeIds: ELIGIBLE_IDS,
      },
    })

    expect(fromPlanning.entries['169'].listStatus).toBe('Watching')
    expect(fromPlanning.entries['169'].watchedEpisodeIds).toEqual([102])
  })

  it('automatically transitions Watching to Completed when all aired episodes are watched', () => {
    let state = createEmptyWatchlistState()
    state = watchlistReducer(state, {
      type: WATCHLIST_ACTIONS.TOGGLE_EPISODE,
      payload: {
        show: SAMPLE_SHOW,
        episodeId: 101,
        eligibleEpisodeIds: ELIGIBLE_IDS,
      },
    })
    expect(state.entries['169'].listStatus).toBe('Watching')

    const completedState = watchlistReducer(state, {
      type: WATCHLIST_ACTIONS.SET_SEASON_WATCHED,
      payload: {
        show: SAMPLE_SHOW,
        seasonEpisodeIds: [102, 103],
        watched: true,
        eligibleEpisodeIds: ELIGIBLE_IDS,
      },
    })

    expect(completedState.entries['169'].listStatus).toBe('Completed')
    expect(completedState.entries['169'].watchedEpisodeIds).toEqual([101, 102, 103])
  })

  it('reverts status from Completed to Watching when unchecking an episode', () => {
    const completedState = watchlistReducer(createEmptyWatchlistState(), {
      type: WATCHLIST_ACTIONS.SET_SEASON_WATCHED,
      payload: {
        show: SAMPLE_SHOW,
        seasonEpisodeIds: ELIGIBLE_IDS,
        watched: true,
        eligibleEpisodeIds: ELIGIBLE_IDS,
      },
    })
    expect(completedState.entries['169'].listStatus).toBe('Completed')

    const revertedState = watchlistReducer(completedState, {
      type: WATCHLIST_ACTIONS.TOGGLE_EPISODE,
      payload: {
        show: SAMPLE_SHOW,
        episodeId: 103,
        eligibleEpisodeIds: ELIGIBLE_IDS,
      },
    })

    expect(revertedState.entries['169'].listStatus).toBe('Watching')
    expect(revertedState.entries['169'].watchedEpisodeIds).toEqual([101, 102])
  })

  it('preserves watchedEpisodeIds immutably when manually setting status to Dropped', () => {
    const watchingState = watchlistReducer(createEmptyWatchlistState(), {
      type: WATCHLIST_ACTIONS.TOGGLE_EPISODE,
      payload: {
        show: SAMPLE_SHOW,
        episodeId: 101,
        eligibleEpisodeIds: ELIGIBLE_IDS,
      },
    })
    const previousIds = watchingState.entries['169'].watchedEpisodeIds

    const droppedState = watchlistReducer(watchingState, {
      type: WATCHLIST_ACTIONS.SET_SHOW_STATUS,
      payload: {
        show: SAMPLE_SHOW,
        listStatus: 'Dropped',
        totalAiredCount: 3,
      },
    })

    expect(droppedState).not.toBe(watchingState)
    expect(droppedState.entries['169']).not.toBe(watchingState.entries['169'])
    expect(droppedState.entries['169'].watchedEpisodeIds).not.toBe(previousIds)
    expect(droppedState.entries['169'].listStatus).toBe('Dropped')
    expect(droppedState.entries['169'].watchedEpisodeIds).toEqual([101])
  })
})
