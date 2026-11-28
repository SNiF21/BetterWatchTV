import DOMPurify from 'dompurify'

/**
 * Sanitizes untrusted HTML strings (such as TVmaze show/episode summaries)
 * using DOMPurify to prevent XSS injection.
 */
export function sanitizeHtml(dirtyHtml) {
  if (typeof dirtyHtml !== 'string' || !dirtyHtml.trim()) {
    return ''
  }

  return DOMPurify.sanitize(dirtyHtml)
}
