import { useMemo, useState } from 'react'
import ImportExportIcon from '@mui/icons-material/ImportExport'
import { Box, Button, Grid, Stack, Tab, Tabs, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import EmptyState from '../components/common/EmptyState'
import ShowCard from '../components/shows/ShowCard'
import WatchlistStatusSelect from '../components/shows/WatchlistStatusSelect'
import ImportExportDialog from '../components/watchlist/ImportExportDialog'
import WatchlistControls from '../components/watchlist/WatchlistControls'
import { useWatchlist } from '../context/watchlistStateContext'
import { FONT_MONO } from '../theme/cinemaTheme'
import { WATCHLIST_STATUSES } from '../utils/watchlistReducer'

function getProgressPercent(entry) {
  if (!entry || !entry.totalAiredCount || entry.totalAiredCount <= 0) {
    return 0
  }
  const watchedCount = Math.min(
    entry.watchedEpisodeIds?.length || 0,
    entry.totalAiredCount,
  )
  return Math.round((watchedCount / entry.totalAiredCount) * 100)
}

function WatchlistPage() {
  const { entriesList, countsByStatus, setShowStatus } = useWatchlist()

  const [activeTab, setActiveTab] = useState('Watching')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [genreFilter, setGenreFilter] = useState('All')
  const [sortBy, setSortBy] = useState('updatedAt')
  const [backupDialogOpen, setBackupDialogOpen] = useState(false)

  const tabEntries = useMemo(
    () => entriesList.filter((entry) => entry.listStatus === activeTab),
    [entriesList, activeTab],
  )

  const availableGenres = useMemo(() => {
    const genreSet = new Set()
    for (const entry of tabEntries) {
      if (Array.isArray(entry.genres)) {
        for (const genre of entry.genres) {
          genreSet.add(genre)
        }
      }
    }
    return Array.from(genreSet).sort((a, b) => a.localeCompare(b))
  }, [tabEntries])

  const effectiveGenreFilter =
    genreFilter !== 'All' && availableGenres.includes(genreFilter)
      ? genreFilter
      : 'All'

  const filteredAndSortedEntries = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()

    const filtered = tabEntries.filter((entry) => {
      if (
        normalizedQuery &&
        !entry.name.toLowerCase().includes(normalizedQuery)
      ) {
        return false
      }
      if (statusFilter !== 'All' && entry.status !== statusFilter) {
        return false
      }
      if (
        effectiveGenreFilter !== 'All' &&
        (!Array.isArray(entry.genres) ||
          !entry.genres.includes(effectiveGenreFilter))
      ) {
        return false
      }
      return true
    })

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.name.localeCompare(b.name)
        case 'progress': {
          const diff = getProgressPercent(b) - getProgressPercent(a)
          return diff !== 0 ? diff : a.name.localeCompare(b.name)
        }
        case 'rating': {
          const diff = (b.rating ?? -1) - (a.rating ?? -1)
          return diff !== 0 ? diff : a.name.localeCompare(b.name)
        }
        case 'updatedAt':
        default: {
          const timeA = Date.parse(a.updatedAt || '') || 0
          const timeB = Date.parse(b.updatedAt || '') || 0
          return timeB - timeA || a.name.localeCompare(b.name)
        }
      }
    })
  }, [tabEntries, searchQuery, statusFilter, effectiveGenreFilter, sortBy])

  const handleResetFilters = () => {
    setSearchQuery('')
    setStatusFilter('All')
    setGenreFilter('All')
    setSortBy('updatedAt')
  }

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        useFlexGap
        sx={{
          alignItems: { xs: 'flex-start', sm: 'flex-end' },
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box>
          <Typography
            variant="overline"
            color="text.secondary"
            sx={{ fontFamily: FONT_MONO, display: 'block', mb: 0.5 }}
          >
            PROJECTION ROOM ARCHIVE • {countsByStatus.total} TRACKED
          </Typography>
          <Typography variant="h3" component="h1" gutterBottom>
            Private Watchlist
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Organize your television screenings, update statuses quickly, and back up your local logbook as JSON.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<ImportExportIcon />}
          onClick={() => setBackupDialogOpen(true)}
          sx={{ fontFamily: FONT_MONO, flexShrink: 0 }}
        >
          Export / Import Backup
        </Button>
      </Stack>

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={activeTab}
          onChange={(_, nextTab) => setActiveTab(nextTab)}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          aria-label="Watchlist status categories"
        >
          {WATCHLIST_STATUSES.map((status) => (
            <Tab
              key={status}
              id={`watchlist-tab-${status}`}
              aria-controls={`watchlist-panel-${status}`}
              value={status}
              label={`${status} (${countsByStatus[status] || 0})`}
              sx={{ fontFamily: FONT_MONO }}
            />
          ))}
        </Tabs>
      </Box>

      <Box
        role="tabpanel"
        id={`watchlist-panel-${activeTab}`}
        aria-labelledby={`watchlist-tab-${activeTab}`}
      >
        <Stack spacing={3}>
          {tabEntries.length > 0 ? (
            <Typography component="h2" className="sr-only">
              {activeTab} programmes
            </Typography>
          ) : null}
          {tabEntries.length > 0 ? (
            <WatchlistControls
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              genreFilter={effectiveGenreFilter}
              onGenreFilterChange={setGenreFilter}
              availableGenres={availableGenres}
              sortBy={sortBy}
              onSortChange={setSortBy}
            />
          ) : null}

          {tabEntries.length === 0 ? (
            <EmptyState
              eyebrow="EMPTY REEL"
              title={`No programmes in ${activeTab}`}
              description={
                countsByStatus.total === 0
                  ? 'Your private watchlist is currently empty. Discover series on the Programme Guide to start tracking episodes.'
                  : `You have no shows marked as ${activeTab}. Browse more series or move tracked shows into this tab.`
              }
              action={
                <Button variant="contained" component={RouterLink} to="/">
                  Discover Shows
                </Button>
              }
            />
          ) : filteredAndSortedEntries.length === 0 ? (
            <EmptyState
              eyebrow="NO MATCHES"
              title="No watchlist programmes match your filters"
              description="Try adjusting your title search, broadcast status, or genre filter."
              action={
                <Button variant="outlined" onClick={handleResetFilters}>
                  Reset Filters
                </Button>
              }
            />
          ) : (
            <Grid container spacing={2.5}>
              {filteredAndSortedEntries.map((entry) => (
                <Grid key={entry.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                  <ShowCard
                    show={entry}
                    footer={
                      <Box
                        sx={{
                          p: 1.5,
                          pt: 1.25,
                          borderTop: 1,
                          borderColor: 'divider',
                        }}
                      >
                        <WatchlistStatusSelect
                          size="small"
                          fullWidth
                          value={entry.listStatus}
                          onChange={(nextStatus) =>
                            setShowStatus(entry, nextStatus, entry.totalAiredCount)
                          }
                        />
                      </Box>
                    }
                  />
                </Grid>
              ))}
            </Grid>
          )}
        </Stack>
      </Box>

      <ImportExportDialog
        open={backupDialogOpen}
        onClose={() => setBackupDialogOpen(false)}
      />
    </Stack>
  )
}

export default WatchlistPage
