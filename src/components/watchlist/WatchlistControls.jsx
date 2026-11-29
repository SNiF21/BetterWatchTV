import { useId } from 'react'
import ClearIcon from '@mui/icons-material/Clear'
import SearchIcon from '@mui/icons-material/Search'
import {
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
} from '@mui/material'
import { FONT_MONO } from '../../theme/cinemaTheme'

const SORT_OPTIONS = [
  { value: 'updatedAt', label: 'Recently Updated' },
  { value: 'title', label: 'Title A–Z' },
  { value: 'progress', label: 'Progress %' },
  { value: 'rating', label: 'Rating' },
]

const SHOW_STATUS_FILTERS = ['All', 'Running', 'Ended']

function WatchlistControls({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  genreFilter,
  onGenreFilterChange,
  availableGenres = [],
  sortBy,
  onSortChange,
}) {
  const searchInputId = useId()
  const statusLabelId = useId()
  const statusSelectId = useId()
  const genreLabelId = useId()
  const genreSelectId = useId()
  const sortLabelId = useId()
  const sortSelectId = useId()

  return (
    <Paper variant="outlined" sx={{ p: { xs: 1.75, sm: 2 } }}>
      <Grid container spacing={1.5} alignItems="center">
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            id={searchInputId}
            fullWidth
            size="small"
            label="Filter by title"
            placeholder="Search your watchlist..."
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" aria-hidden="true" />
                  </InputAdornment>
                ),
                endAdornment: searchQuery ? (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      aria-label="Clear title filter"
                      onClick={() => onSearchChange('')}
                      edge="end"
                    >
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              },
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 4, md: 2.5 }}>
          <FormControl fullWidth size="small">
            <InputLabel id={statusLabelId} sx={{ fontFamily: FONT_MONO }}>
              Show Status
            </InputLabel>
            <Select
              labelId={statusLabelId}
              id={statusSelectId}
              value={statusFilter}
              label="Show Status"
              onChange={(event) => onStatusFilterChange(event.target.value)}
              sx={{ fontFamily: FONT_MONO, fontSize: '0.85rem' }}
            >
              {SHOW_STATUS_FILTERS.map((status) => (
                <MenuItem key={status} value={status}>
                  {status}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid size={{ xs: 12, sm: 4, md: 2.5 }}>
          <FormControl fullWidth size="small">
            <InputLabel id={genreLabelId} sx={{ fontFamily: FONT_MONO }}>
              Genre
            </InputLabel>
            <Select
              labelId={genreLabelId}
              id={genreSelectId}
              value={genreFilter}
              label="Genre"
              onChange={(event) => onGenreFilterChange(event.target.value)}
              sx={{ fontFamily: FONT_MONO, fontSize: '0.85rem' }}
            >
              <MenuItem value="All">All Genres</MenuItem>
              {availableGenres.map((genre) => (
                <MenuItem key={genre} value={genre}>
                  {genre}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid size={{ xs: 12, sm: 4, md: 3 }}>
          <FormControl fullWidth size="small">
            <InputLabel id={sortLabelId} sx={{ fontFamily: FONT_MONO }}>
              Sort By
            </InputLabel>
            <Select
              labelId={sortLabelId}
              id={sortSelectId}
              value={sortBy}
              label="Sort By"
              onChange={(event) => onSortChange(event.target.value)}
              sx={{ fontFamily: FONT_MONO, fontSize: '0.85rem' }}
            >
              {SORT_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>
    </Paper>
  )
}

export default WatchlistControls
