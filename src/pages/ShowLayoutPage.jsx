import { Box, Paper, Stack, Tab, Tabs, Typography } from '@mui/material'
import { Link as RouterLink, Outlet, useLocation, useParams } from 'react-router-dom'
import { FONT_MONO } from '../theme/cinemaTheme'

function ShowLayoutPage() {
  const { id } = useParams()
  const location = useLocation()
  const isEpisodesRoute = location.pathname.endsWith('/episodes')
  const activeTab = isEpisodesRoute ? 'episodes' : 'overview'

  return (
    <Stack spacing={3}>
      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Typography
          variant="overline"
          color="text.secondary"
          sx={{ fontFamily: FONT_MONO, display: 'block', mb: 0.5 }}
        >
          PROGRAMME DOSSIER • ID #{id}
        </Typography>
        <Typography variant="h3" component="h1" gutterBottom>
          Show Programme #{id}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Show metadata, poster, schedule, and overall progress bar will load here once the TVmaze data layer is connected.
        </Typography>
      </Paper>

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={activeTab} aria-label="Show detail sections">
          <Tab
            label="Programme / Overview"
            value="overview"
            component={RouterLink}
            to={`/shows/${id}`}
          />
          <Tab
            label="Episodes"
            value="episodes"
            component={RouterLink}
            to={`/shows/${id}/episodes`}
          />
        </Tabs>
      </Box>

      <Box>
        <Outlet />
      </Box>
    </Stack>
  )
}

export default ShowLayoutPage
