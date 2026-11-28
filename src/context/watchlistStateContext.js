import { createContext, useContext } from 'react'

export const WatchlistStateContext = createContext(null)

export function useWatchlist() {
  const context = useContext(WatchlistStateContext)
  if (!context) {
    throw new Error('useWatchlist must be used within a WatchlistProvider')
  }
  return context
}
