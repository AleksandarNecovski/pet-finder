import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import CloseIcon from '@mui/icons-material/Close'
import RefreshIcon from '@mui/icons-material/Refresh'

import { useT } from '../../i18n/languageContext'

export default function PhotoPanel({
  photo, aiActive, aiSeconds, description, onDescriptionChange,
  onRemove, onRegenerate, regenerating, regenError,
}) {
  const { t } = useT()
  return (
    <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ position: 'relative' }}>
        <Box
          component="img"
          src={photo.previewUrl}
          alt={t('photo.alt')}
          sx={{ display: 'block', width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', borderRadius: 3, bgcolor: 'action.hover' }}
        />
        {aiActive && aiSeconds != null && (
          <Chip
            icon={<AutoAwesomeIcon />}
            label={t('photo.analysisDone', { seconds: aiSeconds.toFixed(1) })}
            sx={{
              position: 'absolute', top: 12, left: 12, maxWidth: 'calc(100% - 72px)',
              bgcolor: 'background.paper', color: 'ai.main', '& .MuiChip-icon': { color: 'ai.main' },
            }}
          />
        )}
        <IconButton
          aria-label={t('photo.remove')}
          onClick={onRemove}
          sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'background.paper', '&:hover': { bgcolor: 'background.paper' } }}
        >
          <CloseIcon />
        </IconButton>
      </Box>

      <Box sx={{ p: 2, borderRadius: 3, bgcolor: aiActive ? 'rgba(124,92,255,0.08)' : 'action.hover' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: aiActive ? 'ai.main' : 'text.primary' }}>
            {aiActive && <AutoAwesomeIcon fontSize="small" />}
            <Typography fontWeight={700}>{aiActive ? t('photo.aiDescription') : t('photo.description')}</Typography>
          </Box>
          {aiActive && (
            <Button
              size="small"
              onClick={onRegenerate}
              disabled={regenerating}
              startIcon={regenerating ? <CircularProgress size={16} /> : <RefreshIcon />}
              sx={{ color: 'ai.main' }}
            >
              {t('photo.regenerate')}
            </Button>
          )}
        </Box>

        <TextField
          multiline
          minRows={3}
          maxRows={8}
          fullWidth
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder={t('photo.descriptionPlaceholder')}
          slotProps={{ htmlInput: { 'aria-label': t('photo.description'), maxLength: 1000 } }}
          sx={{ '& .MuiOutlinedInput-root': { bgcolor: 'background.paper' } }}
        />
        <Typography variant="caption" color={regenError ? 'error' : 'text.secondary'} sx={{ display: 'block', mt: 1 }}>
          {regenError || t('photo.editFreely')}
        </Typography>
      </Box>
    </Paper>
  )
}