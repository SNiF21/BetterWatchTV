import { useId } from 'react'
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material'
import { FONT_MONO } from '../../theme/cinemaTheme'
import { WATCHLIST_STATUSES } from '../../utils/watchlistReducer'

function WatchlistStatusSelect({
  value = 'Not Tracked',
  onChange,
  disabled = false,
  size = 'small',
  fullWidth = false,
}) {
  const labelId = useId()
  const selectId = useId()
  const currentValue = WATCHLIST_STATUSES.includes(value) ? value : 'Not Tracked'

  return (
    <FormControl
      size={size}
      disabled={disabled}
      fullWidth={fullWidth}
      sx={{ minWidth: { xs: '100%', sm: 190 } }}
    >
      <InputLabel id={labelId} sx={{ fontFamily: FONT_MONO }}>
        Watchlist Status
      </InputLabel>
      <Select
        labelId={labelId}
        id={selectId}
        value={currentValue}
        label="Watchlist Status"
        onChange={(event) => onChange(event.target.value)}
        sx={{ fontFamily: FONT_MONO, fontSize: '0.85rem' }}
      >
        <MenuItem value="Not Tracked">Not Tracked</MenuItem>
        {WATCHLIST_STATUSES.map((status) => (
          <MenuItem key={status} value={status}>
            {status}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  )
}

export default WatchlistStatusSelect
