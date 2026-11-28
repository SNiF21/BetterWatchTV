import { BrowserRouter, Route, Routes } from 'react-router-dom'
import ErrorBoundary from './components/common/ErrorBoundary'
import AppLayout from './components/layout/AppLayout'
import { CinemaThemeProvider } from './context/ThemeContext'
import { WatchlistProvider } from './context/WatchlistContext'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'
import ShowEpisodesTab from './pages/ShowEpisodesTab'
import ShowLayoutPage from './pages/ShowLayoutPage'
import ShowOverviewTab from './pages/ShowOverviewTab'
import WatchlistPage from './pages/WatchlistPage'

function App() {
  return (
    <ErrorBoundary>
      <CinemaThemeProvider>
        <WatchlistProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<AppLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/shows/:id" element={<ShowLayoutPage />}>
                  <Route index element={<ShowOverviewTab />} />
                  <Route path="episodes" element={<ShowEpisodesTab />} />
                </Route>
                <Route path="/watchlist" element={<WatchlistPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </WatchlistProvider>
      </CinemaThemeProvider>
    </ErrorBoundary>
  )
}

export default App
