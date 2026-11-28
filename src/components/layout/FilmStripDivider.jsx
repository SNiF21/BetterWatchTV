import { Box } from '@mui/material'

/**
 * Pure-CSS 35mm film-strip perforation divider for vintage cinema section breaks.
 */
function FilmStripDivider({ sx = {} }) {
  return (
    <Box
      aria-hidden="true"
      sx={(theme) => ({
        width: '100%',
        height: 14,
        borderTop: `1px solid ${theme.palette.divider}`,
        borderBottom: `1px solid ${theme.palette.divider}`,
        backgroundColor: theme.palette.background.paper,
        backgroundImage: `repeating-linear-gradient(
          to right,
          transparent 0px,
          transparent 6px,
          ${theme.palette.background.default} 6px,
          ${theme.palette.background.default} 14px,
          transparent 14px,
          transparent 22px
        )`,
        backgroundSize: '22px 8px',
        backgroundRepeat: 'repeat-x',
        backgroundPosition: 'center',
        ...sx,
      })}
    />
  )
}

export default FilmStripDivider
