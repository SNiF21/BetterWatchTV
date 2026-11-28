import { Paper, Typography } from '@mui/material'
import { useParams } from 'react-router-dom'

function ShowEpisodesTab() {
  const { id } = useParams()

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
      <Typography variant="h5" component="h2" gutterBottom>
        Season &amp; Episode Log
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Aired regular episodes grouped by season accordion for show #{id} will render in this nested route.
      </Typography>
    </Paper>
  )
}

export default ShowEpisodesTab
