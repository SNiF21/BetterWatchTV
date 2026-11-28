import { useState } from 'react'
import LocalMoviesIcon from '@mui/icons-material/LocalMovies'
import { Box, Typography } from '@mui/material'
import { FONT_MONO, FONT_SERIF } from '../../theme/cinemaTheme'

/**
 * Displays a show poster image or a vintage monochrome 35mm film-frame fallback
 * when no poster URL is available or when the image fails to load.
 */
function PosterImage({ image, title = 'Programme', aspectRatio = '2 / 3', sx = {} }) {
  const src = image?.medium || image?.original || ''
  const [failedSrc, setFailedSrc] = useState('')
  const showFallback = !src || failedSrc === src

  return (
    <Box
      sx={(theme) => ({
        position: 'relative',
        width: '100%',
        aspectRatio,
        overflow: 'hidden',
        backgroundColor: theme.palette.custom?.surfaceElevated || theme.palette.background.paper,
        borderBottom: `1px solid ${theme.palette.divider}`,
        ...sx,
      })}
    >
      {showFallback ? (
        <Box
          role="img"
          aria-label={`No poster available for ${title}`}
          sx={(theme) => ({
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            px: 3,
            py: 2,
            position: 'relative',
            backgroundColor: theme.palette.background.default,
            color: theme.palette.text.secondary,
            // 35mm film sprocket strips along the left and right edges
            '&::before, &::after': {
              content: '""',
              position: 'absolute',
              top: 0,
              bottom: 0,
              width: 14,
              borderInline: `1px solid ${theme.palette.divider}`,
              backgroundImage: `repeating-linear-gradient(
                to bottom,
                transparent 0px,
                transparent 6px,
                ${theme.palette.divider} 6px,
                ${theme.palette.divider} 14px,
                transparent 14px,
                transparent 22px
              )`,
            },
            '&::before': { left: 0 },
            '&::after': { right: 0 },
          })}
        >
          <LocalMoviesIcon
            aria-hidden="true"
            sx={{ fontSize: 38, mb: 1, opacity: 0.75 }}
          />
          <Typography
            variant="caption"
            sx={{
              fontFamily: FONT_MONO,
              letterSpacing: '0.12em',
              fontSize: '0.68rem',
              mb: 0.75,
            }}
          >
            35MM ARCHIVE • NO STILL
          </Typography>
          <Typography
            variant="subtitle2"
            sx={{
              fontFamily: FONT_SERIF,
              color: 'text.primary',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {title}
          </Typography>
        </Box>
      ) : (
        <Box
          component="img"
          src={src}
          alt={`Poster for ${title}`}
          loading="lazy"
          onError={() => setFailedSrc(src)}
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            filter: 'grayscale(18%) contrast(1.04)',
            transition: 'transform 220ms ease, filter 220ms ease',
            '.MuiCardActionArea-root:hover &': {
              transform: 'scale(1.02)',
              filter: 'grayscale(0%) contrast(1.05)',
            },
          }}
        />
      )}
    </Box>
  )
}

export default PosterImage
