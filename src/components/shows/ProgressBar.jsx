import { Box, LinearProgress, Typography } from '@mui/material'
import { FONT_MONO } from '../../theme/cinemaTheme'

function ProgressBar({ watched = 0, total = 0, compact = false }) {
  const safeTotal = Math.max(0, Number(total) || 0)
  const safeWatched = Math.min(safeTotal, Math.max(0, Number(watched) || 0))
  const percentage = safeTotal === 0 ? 0 : Math.round((safeWatched / safeTotal) * 100)

  const summaryText = compact
    ? `${safeWatched}/${safeTotal} ep • ${percentage}%`
    : `${safeWatched} / ${safeTotal} aired episodes • ${percentage}%`

  return (
    <Box sx={{ width: '100%' }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 0.5,
        }}
      >
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            fontFamily: FONT_MONO,
            fontSize: compact ? '0.72rem' : '0.78rem',
          }}
        >
          {summaryText}
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={percentage}
        aria-label={`Watched progress: ${safeWatched} of ${safeTotal} aired episodes (${percentage}%)`}
        sx={(theme) => ({
          height: compact ? 5 : 7,
          borderRadius: 1,
          backgroundColor: theme.palette.divider,
          '& .MuiLinearProgress-bar': {
            backgroundColor: theme.palette.primary.main,
          },
        })}
      />
    </Box>
  )
}

export default ProgressBar
