import { Component } from 'react'
import { Box, Button, Container, Paper, Typography } from '@mui/material'
import { FONT_MONO } from '../../theme/cinemaTheme'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, errorMessage: '' }
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected projection error occurred.',
    }
  }

  componentDidCatch(error, errorInfo) {
    console.error('BetterWatchTV ErrorBoundary caught an error:', error, errorInfo)
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' })
    window.location.assign('/')
  }

  render() {
    if (this.state.hasError) {
      return (
        <Container maxWidth="sm" sx={{ py: 8 }}>
          <Paper
            variant="outlined"
            role="alert"
            sx={{ p: { xs: 3, sm: 4 }, textAlign: 'center' }}
          >
            <Typography
              variant="overline"
              color="text.secondary"
              sx={{ fontFamily: FONT_MONO, display: 'block', mb: 1 }}
            >
              INTERMISSION • REEL INTERRUPTED
            </Typography>
            <Typography variant="h4" component="h1" gutterBottom>
              Something went wrong
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {this.state.errorMessage}
            </Typography>
            <Box>
              <Button variant="contained" onClick={this.handleReset}>
                Return to Home
              </Button>
            </Box>
          </Paper>
        </Container>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
