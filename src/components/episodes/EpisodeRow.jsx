import { useState } from 'react'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import {
  Box,
  Checkbox,
  Collapse,
  IconButton,
  Stack,
  Typography,
} from '@mui/material'
import { FONT_MONO } from '../../theme/cinemaTheme'
import { formatEpisodeCode } from '../../utils/episodeUtils'
import { sanitizeHtml } from '../../utils/sanitizeHtml'
import SafeHtml from '../common/SafeHtml'

function EpisodeRow({ episode, watched = false, onToggle }) {
  const [summaryExpanded, setSummaryExpanded] = useState(false)

  const episodeCode = formatEpisodeCode(episode.season, episode.number)
  const hasSummary = Boolean(sanitizeHtml(episode.summary))
  const checkboxLabel = `Mark ${episodeCode} ${episode.name} as ${watched ? 'unwatched' : 'watched'}`

  return (
    <Box
      sx={(theme) => ({
        py: 1.25,
        px: { xs: 1, sm: 1.5 },
        borderBottom: `1px solid ${theme.palette.divider}`,
        '&:last-of-type': {
          borderBottom: 'none',
        },
      })}
    >
      <Stack
        direction="row"
        spacing={1}
        useFlexGap
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Stack
          direction="row"
          spacing={1}
          useFlexGap
          sx={{
            alignItems: 'center',
            minWidth: 0,
            flexGrow: 1,
          }}
        >
          <Checkbox
            checked={watched}
            onChange={() => onToggle(episode.id)}
            size="small"
            slotProps={{
              input: {
                'aria-label': checkboxLabel,
              },
            }}
          />

          <Box sx={{ minWidth: 0, flexGrow: 1 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={{ xs: 0.25, sm: 1.25 }}
              useFlexGap
              sx={{ alignItems: { xs: 'flex-start', sm: 'baseline' } }}
            >
              <Typography
                component="span"
                sx={{
                  fontFamily: FONT_MONO,
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: watched ? 'text.secondary' : 'text.primary',
                  flexShrink: 0,
                }}
              >
                {episodeCode}
              </Typography>
              <Typography
                component="span"
                variant="body2"
                sx={{
                  fontWeight: 500,
                  color: watched ? 'text.secondary' : 'text.primary',
                  textDecoration: watched ? 'line-through' : 'none',
                  wordBreak: 'break-word',
                }}
              >
                {episode.name}
              </Typography>
            </Stack>

            <Stack
              direction="row"
              useFlexGap
              sx={{
                flexWrap: 'wrap',
                gap: 1.25,
                mt: 0.25,
                color: 'text.secondary',
              }}
            >
              {episode.airdate ? (
                <Typography
                  variant="caption"
                  sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem' }}
                >
                  {episode.airdate}
                </Typography>
              ) : null}
              {episode.runtime ? (
                <Typography
                  variant="caption"
                  sx={{ fontFamily: FONT_MONO, fontSize: '0.72rem' }}
                >
                  • {episode.runtime}m
                </Typography>
              ) : null}
            </Stack>
          </Box>
        </Stack>

        {hasSummary ? (
          <IconButton
            size="small"
            onClick={() => setSummaryExpanded((prev) => !prev)}
            aria-expanded={summaryExpanded}
            aria-label={`${summaryExpanded ? 'Hide' : 'Show'} summary for ${episodeCode} ${episode.name}`}
            sx={{
              transform: summaryExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 180ms ease',
              flexShrink: 0,
            }}
          >
            <ExpandMoreIcon fontSize="small" />
          </IconButton>
        ) : null}
      </Stack>

      {hasSummary ? (
        <Collapse in={summaryExpanded} timeout="auto" unmountOnExit>
          <Box
            sx={(theme) => ({
              mt: 1,
              ml: { xs: 1.5, sm: 5.25 },
              pl: 1.5,
              borderLeft: `2px solid ${theme.palette.divider}`,
            })}
          >
            <SafeHtml
              html={episode.summary}
              sx={{ fontSize: '0.86rem', color: 'text.secondary' }}
            />
          </Box>
        </Collapse>
      ) : null}
    </Box>
  )
}

export default EpisodeRow
