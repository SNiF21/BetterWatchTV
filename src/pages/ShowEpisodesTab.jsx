import { useMemo } from 'react'
import { Stack, Typography } from '@mui/material'
import { useOutletContext } from 'react-router-dom'
import EmptyState from '../components/common/EmptyState'
import SeasonAccordion from '../components/episodes/SeasonAccordion'
import { useWatchlist } from '../context/watchlistStateContext'
import { FONT_MONO, FONT_SERIF } from '../theme/cinemaTheme'
import { groupEpisodesBySeason } from '../utils/episodeUtils'

function buildExcludedNote(excludedSummary) {
  const { specialsCount, unairedCount, totalExcluded } = excludedSummary
  if (!totalExcluded) {
    return ''
  }

  const parts = []
  if (unairedCount > 0) {
    parts.push(`${unairedCount} unaired`)
  }
  if (specialsCount > 0) {
    parts.push(`${specialsCount} special`)
  }

  return `Note: ${parts.join(' and ')} episode${totalExcluded === 1 ? ' was' : 's were'} excluded from progress calculations.`
}

function ShowEpisodesTab() {
  const { show, eligibleEpisodes, eligibleEpisodeIds, excludedSummary, entry } =
    useOutletContext()
  const { toggleEpisode, setSeasonWatched } = useWatchlist()

  const seasons = useMemo(
    () => groupEpisodesBySeason(eligibleEpisodes),
    [eligibleEpisodes],
  )

  const watchedSet = useMemo(
    () => new Set(entry?.watchedEpisodeIds || []),
    [entry?.watchedEpisodeIds],
  )

  const excludedNote = buildExcludedNote(excludedSummary)

  const handleToggleEpisode = (episodeId) => {
    toggleEpisode(show, episodeId, eligibleEpisodeIds)
  }

  const handleToggleSeason = (seasonEpisodeIds, watched) => {
    setSeasonWatched(show, seasonEpisodeIds, watched, eligibleEpisodeIds)
  }

  return (
    <Stack spacing={2.5}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        useFlexGap
        sx={{
          alignItems: { xs: 'flex-start', sm: 'baseline' },
          justifyContent: 'space-between',
          gap: 1,
        }}
      >
        <Typography variant="h5" component="h2" sx={{ fontFamily: FONT_SERIF }}>
          Season &amp; Episode Log
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ fontFamily: FONT_MONO }}
        >
          {seasons.length} season{seasons.length === 1 ? '' : 's'} •{' '}
          {eligibleEpisodes.length} aired regular episode
          {eligibleEpisodes.length === 1 ? '' : 's'}
        </Typography>
      </Stack>

      {excludedNote ? (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ fontFamily: FONT_MONO }}
        >
          {excludedNote}
        </Typography>
      ) : null}

      {seasons.length === 0 ? (
        <EmptyState
          eyebrow="NO AIRED EPISODES"
          title="No eligible aired episodes yet"
          description="Upcoming announcements or special episodes will appear once regular episodes have aired."
        />
      ) : (
        <Stack spacing={1.5}>
          {seasons.map(({ season, episodes: seasonEpisodes }, index) => (
            <SeasonAccordion
              key={season}
              season={season}
              episodes={seasonEpisodes}
              watchedSet={watchedSet}
              onToggleEpisode={handleToggleEpisode}
              onToggleSeason={handleToggleSeason}
              defaultExpanded={index === 0}
            />
          ))}
        </Stack>
      )}
    </Stack>
  )
}

export default ShowEpisodesTab
