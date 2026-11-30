import { describe, expect, it } from 'vitest'
import {
  calculateProgress,
  getEligibleAiredEpisodes,
  groupEpisodesBySeason,
} from '../utils/episodeUtils'

describe('episodeUtils', () => {
  it('excludes unaired future episodes and special episodes from aired count', () => {
    const referenceNow = new Date('2026-11-30T12:00:00Z')
    const episodes = [
      {
        id: 101,
        name: 'Pilot',
        season: 1,
        number: 1,
        type: 'regular',
        airdate: '2026-10-01',
        airstamp: '2026-10-01T20:00:00Z',
      },
      {
        id: 102,
        name: 'Second Screening',
        season: 1,
        number: 2,
        type: 'regular',
        airdate: '2026-11-01',
        airstamp: '2026-11-01T20:00:00Z',
      },
      {
        id: 103,
        name: 'Behind the Scenes Special',
        season: 1,
        number: null,
        type: 'insignificant_special',
        airdate: '2026-11-05',
        airstamp: '2026-11-05T20:00:00Z',
      },
      {
        id: 104,
        name: 'Significant Special',
        season: 1,
        number: 1,
        type: 'significant_special',
        airdate: '2026-11-06',
        airstamp: '2026-11-06T20:00:00Z',
      },
      {
        id: 105,
        name: 'Future Finale',
        season: 1,
        number: 3,
        type: 'regular',
        airdate: '2026-12-25',
        airstamp: '2026-12-25T20:00:00Z',
      },
      {
        id: 106,
        name: 'TBA Episode',
        season: 1,
        number: 4,
        type: 'regular',
        airdate: '',
        airstamp: '',
      },
    ]

    const eligible = getEligibleAiredEpisodes(episodes, referenceNow)

    expect(eligible.map((ep) => ep.id)).toEqual([101, 102])
    expect(calculateProgress([101, 103, 105], eligible)).toEqual({
      watchedAiredCount: 1,
      totalAired: 2,
      percentage: 50,
    })
  })

  it('computes accurate progress percentage for 0%, partial, 100%, and 0 aired episodes', () => {
    const airedEpisodes = [{ id: 1 }, { id: 2 }, { id: 3 }]

    expect(calculateProgress([], airedEpisodes)).toEqual({
      watchedAiredCount: 0,
      totalAired: 3,
      percentage: 0,
    })

    expect(calculateProgress([1, 2], airedEpisodes)).toEqual({
      watchedAiredCount: 2,
      totalAired: 3,
      percentage: 67,
    })

    expect(calculateProgress([1, 2, 3], airedEpisodes)).toEqual({
      watchedAiredCount: 3,
      totalAired: 3,
      percentage: 100,
    })

    expect(calculateProgress([1], [])).toEqual({
      watchedAiredCount: 0,
      totalAired: 0,
      percentage: 0,
    })
  })

  it('groups eligible aired regular episodes cleanly by season number', () => {
    const episodes = [
      { id: 202, season: 2, number: 2, name: 'S2E2' },
      { id: 102, season: 1, number: 2, name: 'S1E2' },
      { id: 201, season: 2, number: 1, name: 'S2E1' },
      { id: 101, season: 1, number: 1, name: 'S1E1' },
    ]
    const originalSnapshot = [...episodes]

    const grouped = groupEpisodesBySeason(episodes)

    expect(episodes).toEqual(originalSnapshot)
    expect(grouped).toHaveLength(2)
    expect(grouped[0].season).toBe(1)
    expect(grouped[0].episodes.map((ep) => ep.id)).toEqual([101, 102])
    expect(grouped[1].season).toBe(2)
    expect(grouped[1].episodes.map((ep) => ep.id)).toEqual([201, 202])
  })
})
