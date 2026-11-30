import { useState } from 'react'
import DownloadIcon from '@mui/icons-material/Download'
import UploadFileIcon from '@mui/icons-material/UploadFile'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useWatchlist } from '../../context/watchlistStateContext'
import { FONT_MONO, FONT_SERIF } from '../../theme/cinemaTheme'
import {
  buildExportFilename,
  serializeWatchlistExport,
  validateImportPayload,
} from '../../utils/exportValidation'

function ImportExportDialog({ open, onClose }) {
  const { watchlist, countsByStatus, importWatchlist } = useWatchlist()

  const [importText, setImportText] = useState('')
  const [importErrors, setImportErrors] = useState([])
  const [feedbackMessage, setFeedbackMessage] = useState('')
  const [fileName, setFileName] = useState('')

  const resetFeedback = () => {
    setImportErrors([])
    setFeedbackMessage('')
  }

  const handleClose = () => {
    resetFeedback()
    setImportText('')
    setFileName('')
    onClose()
  }

  const handleExportDownload = () => {
    resetFeedback()
    const jsonString = serializeWatchlistExport(watchlist)
    const filename = buildExportFilename()
    const blob = new Blob([jsonString], { type: 'application/json' })
    const objectUrl = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = objectUrl
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(objectUrl)

    setFeedbackMessage(
      `Exported ${countsByStatus.total} programme${countsByStatus.total === 1 ? '' : 's'} to ${filename}.`,
    )
  }

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    resetFeedback()
    setFileName(file.name)
    try {
      const content = await file.text()
      setImportText(content)
    } catch {
      setImportErrors(['Unable to read the selected file. Please try again.'])
    } finally {
      // Allow selecting the same file again if needed
      event.target.value = ''
    }
  }

  const handleImportRestore = () => {
    resetFeedback()
    const result = validateImportPayload(importText)

    if (!result.valid) {
      setImportErrors(result.errors)
      return
    }

    importWatchlist(result.data)
    const restoredCount = Object.keys(result.data.entries).length
    setFeedbackMessage(
      `Restored ${restoredCount} programme${restoredCount === 1 ? '' : 's'} into your watchlist.`,
    )
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="import-export-dialog-title"
    >
      <DialogTitle
        id="import-export-dialog-title"
        sx={{ fontFamily: FONT_SERIF, fontWeight: 700 }}
      >
        Watchlist Backup &amp; Restore
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={3}>
          {/* Export section */}
          <Box>
            <Typography
              variant="overline"
              color="text.secondary"
              sx={{ fontFamily: FONT_MONO, display: 'block', mb: 0.5 }}
            >
              EXPORT ARCHIVE
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              Download a portable JSON snapshot of your {countsByStatus.total} tracked programme
              {countsByStatus.total === 1 ? '' : 's'} and watched episode history.
            </Typography>
            <Button
              variant="contained"
              startIcon={<DownloadIcon />}
              onClick={handleExportDownload}
              sx={{ fontFamily: FONT_MONO }}
            >
              Download JSON Backup
            </Button>
          </Box>

          <Divider />

          {/* Import section */}
          <Stack spacing={1.5}>
            <Box>
              <Typography
                variant="overline"
                color="text.secondary"
                sx={{ fontFamily: FONT_MONO, display: 'block', mb: 0.5 }}
              >
                IMPORT ARCHIVE
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Upload a BetterWatchTV <code>.json</code> backup file or paste exported JSON below. Payloads are validated before replacing local state.
              </Typography>
            </Box>

            <Stack
              direction="row"
              useFlexGap
              sx={{
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 1.5,
              }}
            >
              <Button
                component="label"
                variant="outlined"
                startIcon={<UploadFileIcon />}
                sx={{ fontFamily: FONT_MONO }}
              >
                Choose .json File
                <input
                  type="file"
                  accept=".json,application/json"
                  hidden
                  onChange={handleFileChange}
                />
              </Button>
              {fileName ? (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontFamily: FONT_MONO }}
                >
                  Loaded: {fileName}
                </Typography>
              ) : null}
            </Stack>

            <TextField
              label="Backup JSON"
              multiline
              minRows={6}
              maxRows={12}
              fullWidth
              value={importText}
              onChange={(event) => {
                setImportText(event.target.value)
                if (importErrors.length > 0 || feedbackMessage) {
                  resetFeedback()
                }
              }}
              placeholder='{"version": 1, "entries": { ... }}'
              slotProps={{
                htmlInput: {
                  'aria-label': 'Paste watchlist backup JSON',
                  style: { fontFamily: FONT_MONO, fontSize: '0.8rem' },
                },
              }}
            />

            {importErrors.length > 0 ? (
              <Alert severity="error" variant="outlined" role="alert">
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                  Backup validation failed
                </Typography>
                <Box component="ul" sx={{ m: 0, pl: 2.25 }}>
                  {importErrors.map((err, index) => (
                    <li key={index}>
                      <Typography variant="body2">{err}</Typography>
                    </li>
                  ))}
                </Box>
              </Alert>
            ) : null}

            {feedbackMessage ? (
              <Alert severity="success" variant="outlined" role="status">
                {feedbackMessage}
              </Alert>
            ) : null}
          </Stack>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} sx={{ fontFamily: FONT_MONO }}>
          Close
        </Button>
        <Button
          variant="contained"
          onClick={handleImportRestore}
          disabled={!importText.trim()}
          sx={{ fontFamily: FONT_MONO }}
        >
          Validate &amp; Restore
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ImportExportDialog
