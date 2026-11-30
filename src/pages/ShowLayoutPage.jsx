import { useEffect, useMemo, useRef } from 'react'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import StarIcon from '@mui/icons-material/Star'
import {
  Box,
  Button,
  Chip,
  Paper,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material'
import {
  Link as RouterLink,
  Outlet,
  useLocation,
  useParams,
} from 'react-router-dom'
import EmptyState from '../components/common/EmptyState'
import ErrorState from '../components/common/ErrorState'
import PosterImage from '../components/shows/PosterImage'
import ProgressBar from '../components/shows/ProgressBar'
import WatchlistStatusSelect from '../components/shows/WatchlistStatusSelect'
import { useWatchlist } from '../context/watchlistStateContext'
import { useShowDetails } from '../hooks/useShowDetails'
import { FONT_MONO } from '../theme/cinemaTheme'
import {
  calculateProgress,
  getEligibleAiredEpisodes,
  summarizeExcludedEpisodes,
} from '../utils/episodeUtils'

function formatScheduleText(show) {
  const days = show?.schedule?.days || []
  const time = show?.schedule?.time || ''
  const network = show?.networkName || ''

  const daysText =
    days.length > 0
      ? days.map((day) => (day.endsWith('s') ? day : `${day}s`)).join(', ')
      : ''

  if (daysText || time) {
    const parts = [daysText, time ? `at ${time}` : '', network ? `on ${network}` : '']
      .filter(Boolean)
    return parts.join(' ')
  }

  if (network) {
    return `Broadcast / Platform: ${network}`
  }

  return 'Schedule unavailable'
}

function ShowDetailsSkeleton() {
  return (
    <Stack spacing={3} role="status" aria-label="Loading show details">
      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} useFlexGap>
          <Skeleton
            variant="rectangular"
            sx={{
              width: { xs: 180, sm: 210, md: 220 },
              aspectRatio: '2 / 3',
              height: 'auto',
              mx: { xs: 'auto', md: 0 },
              alignSelf: { xs: 'center', md: 'flex-start' },
              flexShrink: 0,
            }}
          />
          <Stack spacing={1.5} sx={{ flexGrow: 1 }}>
            <Skeleton variant="text" width={140} height={22} />
            <Skeleton variant="text" width="65%" height={44} />
            <Skeleton variant="text" width="45%" height={24} />
            <Skeleton variant="text" width="55%" height={24} />
            <Skeleton variant="rounded" width={200} height={40} sx={{ mt: 1 }} />
            <Skeleton variant="rounded" width="100%" height={14} sx={{ mt: 1 }} />
          </Stack>
        </Stack>
      </Paper>
    </Stack>
  )
}

function ShowLayoutPage() {
  const { id } = useParams()
  const location = useLocation()
  const isEpisodesRoute = location.pathname.endsWith('/episodes')
  const activeTab = isEpisodesRoute ? 'episodes' : 'overview'

  const { show, episodes, isLoading, error, isNotFound, retry } =
    useShowDetails(id)
  const { getShowEntry, setShowStatus, syncShowMetadata } = useWatchlist()

  const eligibleEpisodes = useMemo(
    () => getEligibleAiredEpisodes(episodes),
    [episodes],
  )
  const eligibleEpisodeIds = useMemo(
    () => eligibleEpisodes.map((ep) => ep.id),
    [eligibleEpisodes],
  )
  const excludedSummary = useMemo(
    () => summarizeExcludedEpisodes(episodes),
    [episodes],
  )

  const syncedKeyRef = useRef('')
  useEffect(() => {
    if (!show) {
      return
    }
    const nextSyncKey = `${show.id}:${eligibleEpisodes.length}`
    if (syncedKeyRef.current !== nextSyncKey) {
      syncedKeyRef.current = nextSyncKey
      syncShowMetadata(show, eligibleEpisodes.length)
    }
  }, [show, eligibleEpisodes.length, syncShowMetadata])

  const entry = show ? getShowEntry(show.id) : null
  const progress = useMemo(
    () => calculateProgress(entry?.watchedEpisodeIds || [], eligibleEpisodes),
    [entry?.watchedEpisodeIds, eligibleEpisodes],
  )

  const handleStatusChange = (nextStatus) => {
    if (!show) {
      return
    }
    setShowStatus(show, nextStatus, eligibleEpisodes.length)
  }

  if (isLoading) {
    return (
      <Stack spacing={3}>
        <Box>
          <Button
            component={RouterLink}
            to="/"
            startIcon={<ArrowBackIcon />}
            size="small"
            sx={{ fontFamily: FONT_MONO }}
          >
            Programme Guide
          </Button>
        </Box>
        <ShowDetailsSkeleton />
      </Stack>
    )
  }

  if (isNotFound) {
    return (
      <EmptyState
        eyebrow="404 • REEL NOT FOUND"
        title="Programme Not Found"
        headingComponent="h1"
        description={error || `Show #${id} does not exist in the TVmaze archive.`}
        action={
          <Button component={RouterLink} to="/" variant="contained">
            Return to Featured Screenings
          </Button>
        }
      />
    )
  }

  if (error || !show) {
    return (
      <Stack spacing={3}>
        <Box>
          <Button
            component={RouterLink}
            to="/"
            startIcon={<ArrowBackIcon />}
            size="small"
            sx={{ fontFamily: FONT_MONO }}
          >
            Programme Guide
          </Button>
        </Box>
        <Typography variant="h4" component="h1">
          Programme Unavailable
        </Typography>
        <ErrorState
          title="Unable to Load Programme"
          message={error || 'Could not retrieve programme details.'}
          onRetry={retry}
        />
      </Stack>
    )
  }

  const ratingText =
    typeof show.rating === 'number' ? show.rating.toFixed(1) : 'NR'

  const outletContext = {
    show,
    episodes,
    eligibleEpisodes,
    eligibleEpisodeIds,
    excludedSummary,
    entry,
    progress,
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Button
          component={RouterLink}
          to="/"
          startIcon={<ArrowBackIcon />}
          size="small"
          sx={{ fontFamily: FONT_MONO }}
        >
          Programme Guide
        </Button>
      </Box>

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={3}
          useFlexGap
        >
          <Box
            sx={{
              width: { xs: 180, sm: 210, md: 220 },
              mx: { xs: 'auto', md: 0 },
              alignSelf: { xs: 'center', md: 'flex-start' },
              flexShrink: 0,
              border: 1,
              borderColor: 'divider',
              borderRadius: 1,
              overflow: 'hidden',
            }}
          >
            <PosterImage image={show.image} title={show.name} />
          </Box>

          <Stack spacing={2} sx={{ flexGrow: 1, minWidth: 0 }}>
            <Box>
              <Typography
                variant="overline"
                color="text.secondary"
                sx={{ fontFamily: FONT_MONO, display: 'block', mb: 0.5 }}
              >
                PROGRAMME DOSSIER • #{show.id}
              </Typography>
              <Typography variant="h3" component="h1" gutterBottom>
                {show.name}
              </Typography>

              <Stack
                direction="row"
                useFlexGap
                sx={{
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <Chip
                  icon={<StarIcon fontSize="small" />}
                  label={ratingText}
                  size="small"
                  variant="outlined"
                  sx={{ fontFamily: FONT_MONO }}
                />
                <Chip
                  label={show.status}
                  size="small"
                  variant="outlined"
                  sx={{ fontFamily: FONT_MONO }}
                />
                {show.genres.map((genre) => (
                  <Chip
                    key={genre}
                    label={genre}
                    size="small"
                    sx={{ fontFamily: FONT_MONO }}
                  />
                ))}
              </Stack>
            </Box>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ fontFamily: FONT_MONO }}
            >
              Airs: {formatScheduleText(show)}
            </Typography>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              useFlexGap
              sx={{
                alignItems: { xs: 'stretch', sm: 'center' },
                gap: 2,
              }}
            >
              <WatchlistStatusSelect
                value={entry?.listStatus || 'Not Tracked'}
                onChange={handleStatusChange}
              />
              {entry ? (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontFamily: FONT_MONO }}
                >
                  Tracked in {entry.listStatus}
                </Typography>
              ) : null}
            </Stack>

            <Box sx={{ pt: 0.5 }}>
              <ProgressBar
                watched={progress.watchedAiredCount}
                total={progress.totalAired}
              />
            </Box>
          </Stack>
        </Stack>
      </Paper>

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={activeTab}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          aria-label="Show detail sections"
        >
          <Tab
            label="Programme / Overview"
            value="overview"
            component={RouterLink}
            to={`/shows/${id}`}
          />
          <Tab
            label={`Episodes (${eligibleEpisodes.length})`}
            value="episodes"
            component={RouterLink}
            to={`/shows/${id}/episodes`}
          />
        </Tabs>
      </Box>

      <Box>
        <Outlet context={outletContext} />
      </Box>
    </Stack>
  )
}

export default ShowLayoutPage
