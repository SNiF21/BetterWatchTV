import { useCallback, useMemo, useState } from 'react'
import { CssBaseline, ThemeProvider } from '@mui/material'
import { createCinemaTheme } from '../theme/cinemaTheme'
import { CinemaThemeContext } from './cinemaThemeContext'

const THEME_STORAGE_KEY = 'betterwatchtv_theme'

function readInitialThemeMode() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
    return saved === 'light' || saved === 'dark' ? saved : 'dark'
  } catch {
    return 'dark'
  }
}

export function CinemaThemeProvider({ children }) {
  const [mode, setMode] = useState(readInitialThemeMode)

  const toggleTheme = useCallback(() => {
    setMode((prevMode) => {
      const nextMode = prevMode === 'dark' ? 'light' : 'dark'
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, nextMode)
      } catch {
        // Ignore storage write errors (e.g., private browsing restrictions)
      }
      return nextMode
    })
  }, [])

  const theme = useMemo(() => createCinemaTheme(mode), [mode])

  const contextValue = useMemo(
    () => ({ mode, toggleTheme }),
    [mode, toggleTheme],
  )

  return (
    <CinemaThemeContext.Provider value={contextValue}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </CinemaThemeContext.Provider>
  )
}
