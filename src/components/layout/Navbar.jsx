import DarkModeIcon from '@mui/icons-material/DarkMode'
import LightModeIcon from '@mui/icons-material/LightMode'
import TheatersIcon from '@mui/icons-material/Theaters'
import {
  AppBar,
  Box,
  Button,
  Container,
  IconButton,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material'
import { Link as RouterLink, NavLink } from 'react-router-dom'
import { useThemeMode } from '../../context/cinemaThemeContext'
import { FONT_MONO, FONT_SERIF } from '../../theme/cinemaTheme'

const NAV_ITEMS = [
  { label: 'Home', to: '/', end: true },
  { label: 'Watchlist', to: '/watchlist', end: false },
]

function Navbar() {
  const { mode, toggleTheme } = useThemeMode()
  const isDark = mode === 'dark'
  const themeLabel = isDark
    ? 'Switch to Matinee Print light theme'
    : 'Switch to Darkroom Noir dark theme'

  return (
    <AppBar position="sticky" component="header" elevation={0}>
      <Container maxWidth="lg" disableGutters sx={{ px: { xs: 1.5, sm: 3 } }}>
        <Toolbar
          disableGutters
          sx={{
            minHeight: { xs: 56, sm: 64 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
          }}
        >
          {/* Vintage theatre marquee wordmark */}
          <Box
            component={RouterLink}
            to="/"
            sx={(theme) => ({
              display: 'inline-flex',
              alignItems: 'center',
              gap: { xs: 0.75, sm: 1 },
              px: { xs: 1, sm: 1.5 },
              py: 0.5,
              border: `1px solid ${theme.palette.primary.main}`,
              boxShadow: `inset 0 0 0 2px ${theme.palette.background.paper}, inset 0 0 0 3px ${theme.palette.divider}`,
              borderRadius: 1,
              textDecoration: 'none',
              color: 'inherit',
              flexShrink: 0,
            })}
          >
            <TheatersIcon fontSize="small" aria-hidden="true" />
            <Typography
              component="span"
              sx={{
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: { xs: '1rem', sm: '1.2rem' },
                letterSpacing: '0.02em',
                lineHeight: 1.2,
              }}
            >
              BetterWatchTV
            </Typography>
          </Box>

          {/* Primary navigation and theme toggle */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: { xs: 0.5, sm: 1.5 },
            }}
          >
            <Box
              component="nav"
              aria-label="Main navigation"
              sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.25, sm: 1 } }}
            >
              {NAV_ITEMS.map((item) => (
                <Button
                  key={item.to}
                  component={NavLink}
                  to={item.to}
                  end={item.end}
                  size="small"
                  sx={(theme) => ({
                    px: { xs: 1, sm: 1.5 },
                    py: 0.75,
                    color: theme.palette.text.secondary,
                    borderBottom: '2px solid transparent',
                    borderRadius: 0,
                    fontFamily: FONT_MONO,
                    fontSize: { xs: '0.78rem', sm: '0.85rem' },
                    letterSpacing: '0.04em',
                    whiteSpace: 'nowrap',
                    minWidth: 'auto',
                    '&.active': {
                      color: theme.palette.text.primary,
                      borderBottomColor: theme.palette.primary.main,
                    },
                    '&:hover': {
                      color: theme.palette.text.primary,
                      backgroundColor: 'transparent',
                    },
                  })}
                >
                  {item.label}
                </Button>
              ))}
            </Box>

            <Tooltip title={themeLabel}>
              <IconButton
                onClick={toggleTheme}
                aria-label={themeLabel}
                size="small"
                sx={(theme) => ({
                  border: `1px solid ${theme.palette.divider}`,
                  color: theme.palette.text.primary,
                  ml: { xs: 0.25, sm: 0.5 },
                })}
              >
                {isDark ? (
                  <LightModeIcon fontSize="small" />
                ) : (
                  <DarkModeIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  )
}

export default Navbar
