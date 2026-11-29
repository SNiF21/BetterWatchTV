import { Box, Button, Grid, Link, Paper, Stack, Typography } from '@mui/material'
import { Link as RouterLink, useOutletContext } from 'react-router-dom'
import SafeHtml from '../components/common/SafeHtml'
import { FONT_MONO, FONT_SERIF } from '../theme/cinemaTheme'

function isSafeHttpUrl(url) {
  if (!url || typeof url !== 'string') {
    return false
  }
  return url.startsWith('https://') || url.startsWith('http://')
}

function ShowOverviewTab() {
  const { show, eligibleEpisodes } = useOutletContext()

  const detailItems = [
    { label: 'Premiered', value: show.premiered || 'Unknown' },
    {
      label: 'Ended',
      value: show.ended || (show.status === 'Running' ? 'Ongoing' : '—'),
    },
    { label: 'Language', value: show.language || 'Unknown' },
    {
      label: 'Runtime',
      value: show.runtime ? `${show.runtime} min` : 'Unknown',
    },
    { label: 'Network / Platform', value: show.networkName || 'Unknown' },
  ]

  return (
    <Stack spacing={3}>
      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Typography
          variant="h5"
          component="h2"
          gutterBottom
          sx={{ fontFamily: FONT_SERIF }}
        >
          Programme Synopsis
        </Typography>
        <SafeHtml
          html={show.summary}
          fallbackText="No programme synopsis is available in the TVmaze archive."
        />
      </Paper>

      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Typography
          variant="h5"
          component="h2"
          gutterBottom
          sx={{ fontFamily: FONT_SERIF }}
        >
          Broadcast &amp; Production Details
        </Typography>

        <Grid container spacing={2} sx={{ mt: 0.5, mb: 2.5 }}>
          {detailItems.map((item) => (
            <Grid key={item.label} size={{ xs: 12, sm: 6, md: 4 }}>
              <Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontFamily: FONT_MONO, display: 'block' }}
                >
                  {item.label}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {item.value}
                </Typography>
              </Box>
            </Grid>
          ))}

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontFamily: FONT_MONO, display: 'block' }}
              >
                Official Site
              </Typography>
              {isSafeHttpUrl(show.officialSite) ? (
                <Link
                  href={show.officialSite}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="body2"
                  sx={{ wordBreak: 'break-all' }}
                >
                  Visit Official Page
                </Link>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  Not listed
                </Typography>
              )}
            </Box>
          </Grid>
        </Grid>

        <Button
          variant="contained"
          component={RouterLink}
          to={`/shows/${show.id}/episodes`}
          sx={{ fontFamily: FONT_MONO }}
        >
          Browse Episodes ({eligibleEpisodes.length})
        </Button>
      </Paper>
    </Stack>
  )
}

export default ShowOverviewTab
