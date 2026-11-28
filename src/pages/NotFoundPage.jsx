import { Button, Paper, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { FONT_MONO } from '../theme/cinemaTheme'

function NotFoundPage() {
  return (
    <Paper
      variant="outlined"
      sx={{ p: { xs: 3, sm: 5 }, textAlign: 'center', maxWidth: 560, mx: 'auto' }}
    >
      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ fontFamily: FONT_MONO, display: 'block', mb: 1 }}
      >
        404 • REEL NOT FOUND
      </Typography>
      <Typography variant="h3" component="h1" gutterBottom>
        Programme Missing
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        The screening room route you requested could not be found in the archive.
      </Typography>
      <Button variant="contained" component={RouterLink} to="/">
        Return to Home
      </Button>
    </Paper>
  )
}

export default NotFoundPage
