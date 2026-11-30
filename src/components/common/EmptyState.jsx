import TheatersIcon from '@mui/icons-material/Theaters'
import { Box, Paper, Typography } from '@mui/material'
import { FONT_MONO, FONT_SERIF } from '../../theme/cinemaTheme'

function EmptyState({
  eyebrow = 'ARCHIVE EMPTY',
  title = 'No programmes found',
  description = '',
  action = null,
  headingComponent = 'h2',
}) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 3, sm: 5 },
        textAlign: 'center',
        maxWidth: 560,
        mx: 'auto',
      }}
    >
      <TheatersIcon
        aria-hidden="true"
        sx={{ fontSize: 36, color: 'text.secondary', mb: 1.5 }}
      />
      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ fontFamily: FONT_MONO, display: 'block', mb: 0.5 }}
      >
        {eyebrow}
      </Typography>
      <Typography
        variant="h5"
        component={headingComponent}
        gutterBottom
        sx={{ fontFamily: FONT_SERIF }}
      >
        {title}
      </Typography>
      {description ? (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: action ? 2.5 : 0 }}
        >
          {description}
        </Typography>
      ) : null}
      {action ? <Box>{action}</Box> : null}
    </Paper>
  )
}

export default EmptyState
