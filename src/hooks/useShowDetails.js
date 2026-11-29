import { useCallback, useEffect, useRef, useState } from 'react'
import { getShowWithEpisodes } from '../services/tvmazeApi'

/**
 * Fetches full show details and embedded episodes from TVmaze with AbortController cleanup.
 */
export function useShowDetails(showId) {
  const [state, setState] = useState({
    show: null,
    episodes: [],
    isLoading: true,
    error: null,
    isNotFound: false,
  })
  const [retryCount, setRetryCount] = useState(0)
  const requestIdRef = useRef(0)

  useEffect(() => {
    const controller = new AbortController()
    const currentRequestId = ++requestIdRef.current

    async function loadShowDetails() {
      setState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
        isNotFound: false,
      }))

      try {
        const data = await getShowWithEpisodes(showId, {
          signal: controller.signal,
        })

        if (
          controller.signal.aborted ||
          currentRequestId !== requestIdRef.current
        ) {
          return
        }

        setState({
          show: data.show,
          episodes: data.episodes,
          isLoading: false,
          error: null,
          isNotFound: false,
        })
      } catch (err) {
        if (
          err?.name === 'AbortError' ||
          controller.signal.aborted ||
          currentRequestId !== requestIdRef.current
        ) {
          return
        }

        setState({
          show: null,
          episodes: [],
          isLoading: false,
          error:
            err?.message ||
            'Unable to load show details right now. Please try again.',
          isNotFound: err?.status === 404,
        })
      }
    }

    loadShowDetails()

    return () => {
      controller.abort()
    }
  }, [showId, retryCount])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])

  return {
    ...state,
    retry,
  }
}
