import ClearIcon from '@mui/icons-material/Clear'
import SearchIcon from '@mui/icons-material/Search'
import {
  Box,
  Button,
  Grid,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import EmptyState from '../components/common/EmptyState'
import ErrorState from '../components/common/ErrorState'
import LoadingState from '../components/common/LoadingState'
import ShowCard from '../components/shows/ShowCard'
import featuredShows from '../data/featuredShows.json'
import { useShowSearch } from '../hooks/useShowSearch'
import { FONT_MONO } from '../theme/cinemaTheme'

function HomePage() {
  const {
    query,
    setQuery,
    results,
    isLoading,
    error,
    hasSearched,
    submitSearch,
    clearSearch,
    retrySearch,
  } = useShowSearch()

  const trimmedQuery = query.trim()
  const isSearching = trimmedQuery.length > 0

  return (
    <Stack spacing={4}>
      <Box>
        <Typography
          variant="overline"
          color="text.secondary"
          sx={{ fontFamily: FONT_MONO, display: 'block', mb: 0.5 }}
        >
          NOW SHOWING • TELEVISION ARCHIVE
        </Typography>
        <Typography variant="h3" component="h1" gutterBottom>
          BetterWatchTV Programme Guide
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Browse featured screenings below or search the live TVmaze catalog to track episodes and build your private watchlist.
        </Typography>
      </Box>

      {/* Vintage theatre marquee search bar */}
      <Paper
        component="form"
        onSubmit={submitSearch}
        variant="outlined"
        role="search"
        aria-label="Search television series"
        sx={(theme) => ({
          p: { xs: 2, sm: 2.5 },
          borderColor: theme.palette.primary.main,
          boxShadow: `inset 0 0 0 3px ${theme.palette.background.paper}, inset 0 0 0 4px ${theme.palette.divider}`,
        })}
      >
        <Stack spacing={1.5}>
          <Typography
            component="label"
            htmlFor="show-search-input"
            variant="overline"
            color="text.secondary"
            sx={{ fontFamily: FONT_MONO, lineHeight: 1.4 }}
          >
            MARQUEE SEARCH • QUERY TVMAZE ARCHIVE
          </Typography>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            useFlexGap
            sx={{ alignItems: { xs: 'stretch', sm: 'center' } }}
          >
            <TextField
              id="show-search-input"
              fullWidth
              size="medium"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search TV series (e.g. Twin Peaks, Severance, Fargo)..."
              slotProps={{
                htmlInput: {
                  'aria-label': 'Search TV series',
                },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon aria-hidden="true" color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: query ? (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="Clear search"
                        onClick={clearSearch}
                        edge="end"
                        size="small"
                      >
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                },
              }}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              sx={{
                minWidth: { sm: 120 },
                height: { sm: 56 },
                fontFamily: FONT_MONO,
              }}
            >
              Search
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {/* Live TVmaze search results or curated Featured Screenings */}
      {isSearching ? (
        <Box component="section" aria-labelledby="search-results-heading">
          <Stack
            direction="row"
            useFlexGap
            sx={{
              flexWrap: 'wrap',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              gap: 1,
              mb: 2.5,
            }}
          >
            <Typography id="search-results-heading" variant="h4" component="h2">
              Search Results
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontFamily: FONT_MONO }}
            >
              {isLoading
                ? `Searching "${trimmedQuery}"...`
                : `${results.length} programme${results.length === 1 ? '' : 's'} for "${trimmedQuery}"`}
            </Typography>
          </Stack>

          {isLoading ? (
            <LoadingState count={10} />
          ) : error ? (
            <ErrorState
              title="Search Request Failed"
              message={error}
              onRetry={retrySearch}
            />
          ) : hasSearched && results.length === 0 ? (
            <EmptyState
              eyebrow="NO MATCHING REELS"
              title={`No programmes found matching "${trimmedQuery}"`}
              description="Try checking the spelling, using fewer words, or returning to our curated featured screenings."
              action={
                <Button variant="outlined" onClick={clearSearch}>
                  Clear Search
                </Button>
              }
            />
          ) : (
            <Grid container spacing={2.5}>
              {results.map((show) => (
                <Grid key={show.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                  <ShowCard show={show} />
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      ) : (
        <Box component="section" aria-labelledby="featured-screenings-heading">
          <Stack
            direction="row"
            useFlexGap
            sx={{
              flexWrap: 'wrap',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              gap: 1,
              mb: 2.5,
            }}
          >
            <Typography
              id="featured-screenings-heading"
              variant="h4"
              component="h2"
            >
              Featured Screenings
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontFamily: FONT_MONO }}
            >
              {featuredShows.length} curated programmes
            </Typography>
          </Stack>

          <Grid container spacing={2.5}>
            {featuredShows.map((show) => (
              <Grid key={show.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <ShowCard show={show} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Stack>
  )
}

export default HomePage
