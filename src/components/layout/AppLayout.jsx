import { Box, Container, Typography } from '@mui/material'
import { Outlet } from 'react-router-dom'
import { FONT_MONO } from '../../theme/cinemaTheme'
import FilmStripDivider from './FilmStripDivider'
import Navbar from './Navbar'

function AppLayout() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.default',
        color: 'text.primary',
      }}
    >
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      <Navbar />
      <FilmStripDivider />

      <Container
        component="main"
        id="main-content"
        maxWidth="lg"
        tabIndex={-1}
        sx={{
          flexGrow: 1,
          py: { xs: 3, md: 4 },
          px: { xs: 2, sm: 3 },
          outline: 'none',
        }}
      >
        <Outlet />
      </Container>

      <Box component="footer" sx={{ mt: 'auto' }}>
        <FilmStripDivider />
        <Container
          maxWidth="lg"
          sx={{
            py: 2.5,
            px: { xs: 2, sm: 3 },
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
          }}
        >
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontFamily: FONT_MONO }}
          >
            BetterWatchTV • Vintage Theatre Edition
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontFamily: FONT_MONO }}
          >
            Series data via TVmaze API
          </Typography>
        </Container>
      </Box>
    </Box>
  )
}

export default AppLayout
