import StarIcon from '@mui/icons-material/Star'
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Stack,
  Typography,
} from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { useWatchlist } from '../../context/watchlistStateContext'
import { FONT_MONO, FONT_SERIF } from '../../theme/cinemaTheme'
import PosterImage from './PosterImage'
import ProgressBar from './ProgressBar'

function ShowCard({ show, footer = null }) {
  const { getShowEntry } = useWatchlist()
  const entry = getShowEntry(show.id)

  const premiereYear = show.premiered ? show.premiered.slice(0, 4) : null
  const ratingText =
    typeof show.rating === 'number' ? show.rating.toFixed(1) : 'NR'
  const visibleGenres = Array.isArray(show.genres) ? show.genres.slice(0, 2) : []

  return (
    <Card
      elevation={0}
      sx={(theme) => ({
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'border-color 180ms ease, transform 180ms ease',
        '&:hover': {
          borderColor: theme.palette.primary.main,
        },
      })}
    >
      <CardActionArea
        component={RouterLink}
        to={`/shows/${show.id}`}
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          justifyContent: 'flex-start',
        }}
      >
        <Box sx={{ position: 'relative', width: '100%' }}>
          <PosterImage image={show.image} title={show.name} />
          {entry ? (
            <Chip
              label={entry.listStatus}
              size="small"
              color="primary"
              sx={{
                position: 'absolute',
                top: 10,
                right: 10,
                fontFamily: FONT_MONO,
                fontSize: '0.7rem',
                fontWeight: 600,
                height: 24,
                boxShadow: 2,
              }}
            />
          ) : null}
        </Box>

        <CardContent
          sx={{
            flexGrow: 1,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
            p: 2,
          }}
        >
          <Typography
            variant="h6"
            component="h3"
            sx={{
              fontFamily: FONT_SERIF,
              fontSize: '1.08rem',
              lineHeight: 1.25,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {show.name}
          </Typography>

          <Stack
            direction="row"
            useFlexGap
            sx={{
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 1,
              color: 'text.secondary',
            }}
          >
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.35,
                fontFamily: FONT_MONO,
                fontSize: '0.76rem',
              }}
            >
              <StarIcon aria-hidden="true" sx={{ fontSize: 14 }} />
              <span>{ratingText}</span>
            </Box>

            {premiereYear ? (
              <Typography
                variant="caption"
                sx={{ fontFamily: FONT_MONO, fontSize: '0.76rem' }}
              >
                • {premiereYear}
              </Typography>
            ) : null}

            {show.status ? (
              <Typography
                variant="caption"
                sx={{ fontFamily: FONT_MONO, fontSize: '0.76rem' }}
              >
                • {show.status}
              </Typography>
            ) : null}
          </Stack>

          {visibleGenres.length > 0 ? (
            <Stack
              direction="row"
              useFlexGap
              sx={{ flexWrap: 'wrap', gap: 0.75 }}
            >
              {visibleGenres.map((genre) => (
                <Chip
                  key={genre}
                  label={genre}
                  size="small"
                  variant="outlined"
                  sx={{
                    fontFamily: FONT_MONO,
                    fontSize: '0.68rem',
                    height: 22,
                  }}
                />
              ))}
            </Stack>
          ) : null}

          {entry && entry.totalAiredCount > 0 ? (
            <Box sx={{ mt: 'auto', pt: 1 }}>
              <ProgressBar
                watched={entry.watchedEpisodeIds.length}
                total={entry.totalAiredCount}
                compact
              />
            </Box>
          ) : null}
        </CardContent>
      </CardActionArea>
      {footer}
    </Card>
  )
}

export default ShowCard
