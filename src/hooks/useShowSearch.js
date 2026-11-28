import { useCallback, useEffect, useRef, useState } from 'react'
import { searchShows } from '../services/tvmazeApi'

/**
 * Manages live TVmaze show search with debouncing, AbortController cancellation,
 * and loading/error/empty states so stale requests never overwrite newer results.
 */
export function useShowSearch({ debounceMs = 350 } = {}) {
  const [query, setQueryState] = useState('')
  const [results, setResults] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [hasSearched, setHasSearched] = useState(false)

  const abortControllerRef = useRef(null)
  const requestIdRef = useRef(0)

  const abortActiveRequest = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
  }, [])

  const resetSearchState = useCallback(() => {
    abortActiveRequest()
    requestIdRef.current += 1
    setResults([])
    setError(null)
    setIsLoading(false)
    setHasSearched(false)
  }, [abortActiveRequest])

  const executeSearch = useCallback(
    async (searchTerm) => {
      const trimmed = searchTerm.trim()

      if (!trimmed) {
        resetSearchState()
        return
      }

      abortActiveRequest()
      const controller = new AbortController()
      abortControllerRef.current = controller
      const currentRequestId = ++requestIdRef.current

      setIsLoading(true)
      setError(null)

      try {
        const shows = await searchShows(trimmed, { signal: controller.signal })
        if (
          controller.signal.aborted ||
          currentRequestId !== requestIdRef.current
        ) {
          return
        }
        setResults(shows)
        setHasSearched(true)
        setIsLoading(false)
      } catch (err) {
        if (
          err?.name === 'AbortError' ||
          controller.signal.aborted ||
          currentRequestId !== requestIdRef.current
        ) {
          return
        }
        setError(
          err?.message || 'Unable to reach TVmaze right now. Please try again.',
        )
        setResults([])
        setHasSearched(true)
        setIsLoading(false)
      }
    },
    [abortActiveRequest, resetSearchState],
  )

  const setQuery = useCallback(
    (nextQuery) => {
      setQueryState(nextQuery)
      if (!nextQuery.trim()) {
        resetSearchState()
      }
    },
    [resetSearchState],
  )

  useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed) {
      return undefined
    }

    const timerId = window.setTimeout(() => {
      executeSearch(trimmed)
    }, debounceMs)

    return () => {
      window.clearTimeout(timerId)
      abortActiveRequest()
    }
  }, [query, debounceMs, executeSearch, abortActiveRequest])

  useEffect(() => abortActiveRequest, [abortActiveRequest])

  const submitSearch = useCallback(
    (event) => {
      if (event) {
        event.preventDefault()
      }
      executeSearch(query)
    },
    [executeSearch, query],
  )

  const clearSearch = useCallback(() => {
    setQueryState('')
    resetSearchState()
  }, [resetSearchState])

  const retrySearch = useCallback(() => {
    executeSearch(query)
  }, [executeSearch, query])

  return {
    query,
    setQuery,
    results,
    isLoading,
    error,
    hasSearched,
    submitSearch,
    clearSearch,
    retrySearch,
  }
}
