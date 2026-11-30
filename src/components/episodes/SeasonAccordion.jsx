import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Stack,
  Typography,
} from '@mui/material'
import { FONT_MONO, FONT_SERIF } from '../../theme/cinemaTheme'
import EpisodeRow from './EpisodeRow'

function SeasonAccordion({
  season,
  episodes = [],
  watchedSet,
  onToggleEpisode,
  onToggleSeason,
  defaultExpanded = false,
}) {
  const seasonEpisodeIds = episodes.map((ep) => ep.id)
  const watchedCount = seasonEpisodeIds.reduce(
    (count, id) => (watchedSet.has(id) ? count + 1 : count),
    0,
  )
  const allWatched = episodes.length > 0 && watchedCount === episodes.length

  const headerId = `season-${season}-header`
  const contentId = `season-${season}-content`

  return (
    <Accordion
      defaultExpanded={defaultExpanded}
      variant="outlined"
      disableGutters
      slots={{ heading: 'div' }}
      slotProps={{
        region: {
          id: contentId,
          'aria-labelledby': headerId,
        },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexWrap: { xs: 'wrap', sm: 'nowrap' },
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          pr: { xs: 1.5, sm: 2.5 },
          pb: { xs: 1, sm: 0 },
        }}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls={contentId}
          id={headerId}
          sx={{
            flexGrow: 1,
            minWidth: 0,
            px: { xs: 1.5, sm: 2.5 },
            py: 0.5,
            '& .MuiAccordionSummary-content': {
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1,
              mr: 1,
            },
          }}
        >
          <Box>
            <Typography
              variant="h6"
              component="h3"
              sx={{ fontFamily: FONT_SERIF, fontSize: '1.08rem' }}
            >
              Season {season}
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontFamily: FONT_MONO }}
            >
              {watchedCount} / {episodes.length} watched
            </Typography>
          </Box>
        </AccordionSummary>

        <Button
          size="small"
          variant={allWatched ? 'outlined' : 'contained'}
          onClick={() => onToggleSeason(seasonEpisodeIds, !allWatched)}
          sx={{
            fontFamily: FONT_MONO,
            fontSize: '0.74rem',
            flexShrink: 0,
            ml: { xs: 1.5, sm: 0 },
          }}
        >
          {allWatched ? 'Mark Season Unwatched' : 'Mark Season Watched'}
        </Button>
      </Box>

      <AccordionDetails
        sx={(theme) => ({
          p: 0,
          borderTop: `1px solid ${theme.palette.divider}`,
        })}
      >
        <Stack>
          {episodes.map((episode) => (
            <EpisodeRow
              key={episode.id}
              episode={episode}
              watched={watchedSet.has(episode.id)}
              onToggle={onToggleEpisode}
            />
          ))}
        </Stack>
      </AccordionDetails>
    </Accordion>
  )
}

export default SeasonAccordion
