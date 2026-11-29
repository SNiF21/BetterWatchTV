import { Box, Typography } from '@mui/material'
import { sanitizeHtml } from '../../utils/sanitizeHtml'

/**
 * Safely renders sanitized HTML fragments (such as TVmaze summaries) via DOMPurify.
 */
function SafeHtml({ html, fallbackText = '', component = 'div', sx = {} }) {
  const cleanHtml = sanitizeHtml(html)

  if (!cleanHtml) {
    return fallbackText ? (
      <Typography variant="body2" color="text.secondary">
        {fallbackText}
      </Typography>
    ) : null
  }

  return (
    <Box
      component={component}
      dangerouslySetInnerHTML={{ __html: cleanHtml }}
      sx={{
        color: 'text.primary',
        lineHeight: 1.7,
        '& p': {
          mt: 0,
          mb: 1.5,
        },
        '& p:last-child': {
          mb: 0,
        },
        '& a': {
          color: 'primary.main',
          textDecoration: 'underline',
        },
        ...sx,
      }}
    />
  )
}

export default SafeHtml
