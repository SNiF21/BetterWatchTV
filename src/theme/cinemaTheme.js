import { createTheme } from '@mui/material/styles'

const DARKROOM_NOIR = {
  backgroundDefault: '#0D0D0D',
  backgroundPaper: '#171717',
  surfaceElevated: '#212121',
  textPrimary: '#F2F0EA',
  textSecondary: '#A6A49E',
  divider: '#2E2E2E',
  actionPrimary: '#E6E3DD',
  actionPrimaryContrast: '#0D0D0D',
  error: '#CF6679',
}

const MATINEE_PRINT = {
  backgroundDefault: '#F5F3EE',
  backgroundPaper: '#FFFFFF',
  surfaceElevated: '#EBE7DF',
  textPrimary: '#141414',
  textSecondary: '#55534E',
  divider: '#D8D4CC',
  actionPrimary: '#141414',
  actionPrimaryContrast: '#FFFFFF',
  error: '#9E2A2B',
}

export const FONT_MONO = "'IBM Plex Mono', ui-monospace, monospace"
export const FONT_SERIF = "'Playfair Display', Georgia, serif"
export const FONT_SANS = "'Inter', system-ui, -apple-system, sans-serif"

/**
 * Creates the vintage black-and-white cinema MUI theme for Darkroom Noir ('dark')
 * or Matinee Print ('light').
 */
export function createCinemaTheme(mode = 'dark') {
  const isDark = mode !== 'light'
  const paletteTokens = isDark ? DARKROOM_NOIR : MATINEE_PRINT

  return createTheme({
    palette: {
      mode: isDark ? 'dark' : 'light',
      primary: {
        main: paletteTokens.actionPrimary,
        contrastText: paletteTokens.actionPrimaryContrast,
      },
      secondary: {
        main: paletteTokens.textSecondary,
        contrastText: paletteTokens.actionPrimaryContrast,
      },
      error: {
        main: paletteTokens.error,
      },
      background: {
        default: paletteTokens.backgroundDefault,
        paper: paletteTokens.backgroundPaper,
      },
      text: {
        primary: paletteTokens.textPrimary,
        secondary: paletteTokens.textSecondary,
      },
      divider: paletteTokens.divider,
      custom: {
        surfaceElevated: paletteTokens.surfaceElevated,
      },
    },
    shape: {
      borderRadius: 4,
    },
    typography: {
      fontFamily: FONT_SANS,
      h1: {
        fontFamily: FONT_SERIF,
        fontWeight: 700,
        letterSpacing: '-0.015em',
      },
      h2: {
        fontFamily: FONT_SERIF,
        fontWeight: 700,
        letterSpacing: '-0.01em',
      },
      h3: {
        fontFamily: FONT_SERIF,
        fontWeight: 600,
      },
      h4: {
        fontFamily: FONT_SERIF,
        fontWeight: 600,
      },
      overline: {
        fontFamily: FONT_MONO,
        letterSpacing: '0.12em',
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: paletteTokens.backgroundDefault,
            color: paletteTokens.textPrimary,
          },
          'a:focus-visible, button:focus-visible, [tabindex]:focus-visible, [role="button"]:focus-visible, input:focus-visible, textarea:focus-visible, select:focus-visible':
            {
              outline: `2px solid ${paletteTokens.actionPrimary}`,
              outlineOffset: '2px',
            },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundColor: paletteTokens.backgroundPaper,
            color: paletteTokens.textPrimary,
            borderBottom: `1px solid ${paletteTokens.divider}`,
            backgroundImage: 'none',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            borderColor: paletteTokens.divider,
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            border: `1px solid ${paletteTokens.divider}`,
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 600,
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 600,
          },
        },
      },
    },
  })
}
