import { useRef, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import LinearProgress from '@mui/material/LinearProgress'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import CameraAltOutlinedIcon from '@mui/icons-material/CameraAltOutlined'
import PhotoLibraryOutlinedIcon from '@mui/icons-material/PhotoLibraryOutlined'
import { IMAGE_TYPES, MAX_IMAGE_MB } from '../../utils/constants'

import { useT } from '../../i18n/languageContext'

// status: 'idle' | 'loading' | 'done' | 'error' | 'manual'
export default function PhotoUpload({
  photo, status, error, photoError, onFile, onRetry, onManual, onRemove, onContinue,
}) {
  const { t } = useT()
  const cameraRef = useRef(null)
  const galleryRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  // Phones and tablets get a "Take a photo" button that opens the camera directly
  const hasCamera = useMediaQuery('(pointer: coarse)', { noSsr: true })
  const accept = IMAGE_TYPES.join(',')

  const handleInput = (e) => {
    const file = e.target.files?.[0]
    e.target.value = '' // lets the user choose the same file again
    if (file) onFile(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) onFile(file)
  }

  // A photo is already chosen
  if (photo) {
    return (
      <Paper sx={{ p: { xs: 2, sm: 3 }, maxWidth: 560, mx: 'auto' }}>
        <Box
          component="img"
          src={photo.previewUrl}
          alt={t('photo.selectedAlt')}
          sx={{ display: 'block', width: '100%', maxHeight: 360, objectFit: 'cover', borderRadius: 3 }}
        />

        {status === 'loading' && (
          <Box role="status" sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'ai.main', mb: 1 }}>
              <AutoAwesomeIcon fontSize="small" />
              <Typography fontWeight={600}>{t('photo.analyzing')}</Typography>
            </Box>
            <LinearProgress
              sx={{
                borderRadius: 1,
                bgcolor: 'rgba(124,92,255,0.15)',
                '& .MuiLinearProgress-bar': { bgcolor: 'ai.main' },
              }}
            />
            <Button color="secondary" onClick={onRemove} sx={{ mt: 1.5 }}>{t('common.cancel')}</Button>
          </Box>
        )}

        {status === 'error' && (
          <Box sx={{ mt: 2 }}>
            <Alert severity="error">{error}</Alert>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
              <Button variant="contained" onClick={onRetry}>{t('photo.tryAgain')}</Button>
              <Button variant="outlined" color="secondary" onClick={onManual}>{t('photo.fillManually')}</Button>
              <Button color="secondary" onClick={onRemove}>{t('photo.chooseAnother')}</Button>
            </Box>
          </Box>
        )}

        {(status === 'done' || status === 'manual') && (
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
            <Button variant="contained" color="secondary" onClick={onContinue}>{t('common.continue')}</Button>
            <Button color="secondary" onClick={onRemove}>{t('photo.chooseAnother')}</Button>
          </Box>
        )}
      </Paper>
    )
  }

  // No photo yet
  return (
    <Paper
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      sx={{
        p: { xs: 3, sm: 6 }, maxWidth: 560, mx: 'auto', textAlign: 'center',
        border: 2, borderStyle: 'dashed',
        borderColor: dragging ? 'primary.main' : 'divider',
        bgcolor: dragging ? 'rgba(242,107,58,0.06)' : 'background.paper',
      }}
    >
      <Typography sx={{ fontSize: 48 }}>📸</Typography>
      <Typography variant="h6" component="h2" fontWeight={700}>{t('photo.addTitle')}</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        {t('photo.addText', { mb: MAX_IMAGE_MB })}
      </Typography>

      {photoError && <Alert severity="error" sx={{ mb: 2, textAlign: 'left' }}>{photoError}</Alert>}

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5, justifyContent: 'center' }}>
        {hasCamera && (
          <Button variant="contained" size="large" startIcon={<CameraAltOutlinedIcon />} onClick={() => cameraRef.current?.click()}>
            {t('photo.takePhoto')}
          </Button>
        )}
        <Button
          variant={hasCamera ? 'outlined' : 'contained'}
          color={hasCamera ? 'secondary' : 'primary'}
          size="large"
          startIcon={<PhotoLibraryOutlinedIcon />}
          onClick={() => galleryRef.current?.click()}
        >
          {hasCamera ? t('photo.fromGallery') : t('photo.choose')}
        </Button>
      </Box>
      {!hasCamera && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>{t('photo.dragDrop')}</Typography>
      )}

      <input ref={cameraRef} type="file" accept={accept} capture="environment" hidden onChange={handleInput} />
      <input ref={galleryRef} type="file" accept={accept} hidden onChange={handleInput} />
    </Paper>
  )
}