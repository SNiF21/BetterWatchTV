import { createContext, useContext } from 'react'

export const CinemaThemeContext = createContext({
  mode: 'dark',
  toggleTheme: () => {},
})

export function useThemeMode() {
  return useContext(CinemaThemeContext)
}
