import { Box, Paper, Stack, Typography } from '@mui/material'
import { FONT_MONO } from '../theme/cinemaTheme'

function WatchlistPage() {
  return (
    <Stack spacing={3}>
      <Box>
        <Typography
          variant="overline"
          color="text.secondary"
          sx={{ fontFamily: FONT_MONO, display: 'block', mb: 0.5 }}
        >
          PROJECTION ROOM ARCHIVE
        </Typography>
        <Typography variant="h3" component="h1" gutterBottom>
          Private Watchlist
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Planning, Watching, Completed, and Dropped tabs with filter, sort, and JSON backup tools will live here.
        </Typography>
      </Box>

      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Typography variant="h6" component="h2" gutterBottom>
          Watchlist Shell Ready
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Local persistence and status tabs will be wired in upcoming phases.
        </Typography>
      </Paper>
    </Stack>
  )
}

export default WatchlistPage
