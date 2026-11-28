import { Button, Paper, Typography } from '@mui/material'
import { Link as RouterLink, useParams } from 'react-router-dom'

function ShowOverviewTab() {
  const { id } = useParams()

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
      <Typography variant="h5" component="h2" gutterBottom>
        Programme Overview
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Sanitized synopsis, premiere dates, network schedule, and runtime details for show #{id} will render in this nested index route.
      </Typography>
      <Button variant="outlined" component={RouterLink} to={`/shows/${id}/episodes`}>
        View Episodes Tab
      </Button>
    </Paper>
  )
}

export default ShowOverviewTab
