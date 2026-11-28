import { Box, Button, Paper, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { FONT_MONO } from '../theme/cinemaTheme'

function HomePage() {
  return (
    <Stack spacing={3}>
      <Box>
        <Typography
          variant="overline"
          color="text.secondary"
          sx={{ fontFamily: FONT_MONO, display: 'block', mb: 0.5 }}
        >
          NOW SHOWING
        </Typography>
        <Typography variant="h3" component="h1" gutterBottom>
          Featured Screenings
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Curated television programmes and live TVmaze archive search will appear here.
        </Typography>
      </Box>

      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Typography variant="h6" component="h2" gutterBottom>
          Phase 2 Layout &amp; Routing Shell Ready
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Explore the nested show programme route or open the watchlist shell to verify navigation.
        </Typography>
        <Stack direction="row" flexWrap="wrap" gap={1.5}>
          <Button variant="contained" component={RouterLink} to="/shows/169">
            Preview Show Route (/shows/169)
          </Button>
          <Button variant="outlined" component={RouterLink} to="/watchlist">
            Open Watchlist
          </Button>
        </Stack>
      </Paper>
    </Stack>
  )
}

export default HomePage
