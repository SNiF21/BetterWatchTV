import { Box, Card, CardContent, Grid, Skeleton } from '@mui/material'

function LoadingState({ count = 8 }) {
  return (
    <Box role="status" aria-live="polite" aria-label="Loading programmes">
      <Grid container spacing={2.5}>
        {Array.from({ length: count }, (_, index) => (
          <Grid key={index} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
            <Card sx={{ height: '100%' }}>
              <Skeleton
                variant="rectangular"
                animation="wave"
                sx={{ width: '100%', aspectRatio: '2 / 3', height: 'auto' }}
              />
              <CardContent>
                <Skeleton variant="text" width="80%" height={28} />
                <Skeleton variant="text" width="55%" height={20} sx={{ mb: 1 }} />
                <Box sx={{ display: 'flex', gap: 0.75 }}>
                  <Skeleton variant="rounded" width={58} height={24} />
                  <Skeleton variant="rounded" width={64} height={24} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  )
}

export default LoadingState
