import { describe, expect, it } from 'vitest'
import {
  serializeWatchlistExport,
  validateImportPayload,
} from '../utils/exportValidation'

describe('exportValidation', () => {
  it('accepts valid exported JSON and rejects malformed or invalid-status payloads with clear errors', () => {
    const validWatchlist = {
      version: 1,
      entries: {
        '169': {
          id: 169,
          name: 'Breaking Bad',
          image: {
            medium: 'https://static.tvmaze.com/uploads/images/medium_portrait/501/1253519.jpg',
            original: 'https://static.tvmaze.com/uploads/images/original_untouched/501/1253519.jpg',
          },
          genres: ['Drama', 'Crime'],
          rating: 9.2,
          status: 'Ended',
          totalAiredCount: 62,
          listStatus: 'Watching',
          watchedEpisodeIds: [12192, 12193],
          updatedAt: '2026-11-30T10:00:00.000Z',
        },
      },
    }

    const exportedJson = serializeWatchlistExport(validWatchlist)
    const validResult = validateImportPayload(exportedJson)

    expect(validResult.valid).toBe(true)
    expect(validResult.errors).toEqual([])
    expect(validResult.data).toEqual(validWatchlist)

    const malformedJsonResult = validateImportPayload('{broken json')
    expect(malformedJsonResult.valid).toBe(false)
    expect(malformedJsonResult.data).toBeNull()
    expect(malformedJsonResult.errors[0]).toMatch(/invalid json syntax/i)

    const invalidStatusPayload = JSON.stringify({
      version: 1,
      entries: {
        '169': {
          ...validWatchlist.entries['169'],
          listStatus: 'PausedForever',
        },
      },
    })
    const invalidStatusResult = validateImportPayload(invalidStatusPayload)
    expect(invalidStatusResult.valid).toBe(false)
    expect(invalidStatusResult.data).toBeNull()
    expect(invalidStatusResult.errors[0]).toMatch(/invalid liststatus/i)
  })
})
