import ReplayIcon from '@mui/icons-material/Replay'
import { Alert, AlertTitle, Box, Button } from '@mui/material'

function ErrorState({
  title = 'Projection Interrupted',
  message = 'Unable to load programmes right now.',
  onRetry,
  retryLabel = 'Retry',
}) {
  return (
    <Alert
      severity="error"
      variant="outlined"
      role="alert"
      sx={{
        alignItems: 'flex-start',
        py: 2,
        px: 2.5,
      }}
      action={
        onRetry ? (
          <Button
            color="inherit"
            size="small"
            variant="outlined"
            startIcon={<ReplayIcon fontSize="small" />}
            onClick={onRetry}
            sx={{ mt: 0.5, whiteSpace: 'nowrap' }}
          >
            {retryLabel}
          </Button>
        ) : null
      }
    >
      <AlertTitle sx={{ fontWeight: 700 }}>{title}</AlertTitle>
      <Box component="span">{message}</Box>
    </Alert>
  )
}

export default ErrorState
