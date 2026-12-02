import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormHelperText from '@mui/material/FormHelperText'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import AiLabel from '../ai/AiLabel'
import ColorPicker from './ColorPicker'
import FeaturesField from './FeaturesField'
import { SIZES } from '../../utils/constants'
import { MAX_NOTES } from '../../utils/reportForm'
import { sizeLabel } from '../../utils/reports'
import { getErrorMessage } from '../../utils/validation'
import { useT } from '../../i18n/languageContext'

// Render with key={report.id}, so the form starts from the right report
export default function EditReportDialog({ report, onClose, onSave }) {
  const { t } = useT()
  const theme = useTheme()
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'), { noSsr: true })
  const isLost = report.type === 'LOST'

  const [form, setForm] = useState(() => ({
    name: report.name ?? '',
    breed: report.breed ?? '',
    size: report.size ?? '',
    colors: report.colors ?? [],
    features: report.features ?? [],
    description: report.description ?? '',
    notes: report.notes ?? '',
  }))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')

  const set = (patch) => setForm((f) => ({ ...f, ...patch }))

  const submit = async () => {
    const next = {}
    if (!form.size) next.size = t('form.errors.size')
    if (form.colors.length === 0) next.colors = t('form.errors.colors')
    setErrors(next)
    if (Object.keys(next).length > 0) return

    const orNull = (s) => s.trim() || null
    setSaving(true)
    setServerError('')
    try {
      await onSave(report.id, {
        name: isLost ? orNull(form.name) : null,
        breed: orNull(form.breed),
        size: form.size,
        colors: form.colors,
        features: form.features,
        description: form.description.trim(),
        notes: orNull(form.notes),
      })
    } catch (err) {
      setServerError(getErrorMessage(err, t('myReports.edit.error')))
      setSaving(false)
    }
  }

  return (
    <Dialog open onClose={saving ? undefined : onClose} fullScreen={fullScreen} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 700 }}>{t('myReports.edit.title')}</DialogTitle>
      <DialogContent dividers>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {t('myReports.edit.info')}
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {isLost && (
            <Box>
              <AiLabel>{t('form.name')}</AiLabel>
              <TextField
                fullWidth
                value={form.name}
                onChange={(e) => set({ name: e.target.value })}
                slotProps={{ htmlInput: { 'aria-label': t('form.nameLabel'), maxLength: 40 } }}
              />
            </Box>
          )}

          <Box>
            <AiLabel>{t('form.breed')}</AiLabel>
            <TextField
              fullWidth
              value={form.breed}
              onChange={(e) => set({ breed: e.target.value })}
              slotProps={{ htmlInput: { 'aria-label': t('form.breed'), maxLength: 60 } }}
            />
          </Box>

          <Box>
            <AiLabel>{t('form.size')}</AiLabel>
            <ToggleButtonGroup
              exclusive
              fullWidth
              value={form.size}
              onChange={(_, value) => value && set({ size: value })}
              aria-label={t('form.size')}
              sx={{ '& .MuiToggleButton-root': { minHeight: 48, textTransform: 'none', fontWeight: 600 } }}
            >
              {SIZES.map((s) => (
                <ToggleButton key={s} value={s}>{sizeLabel(s)}</ToggleButton>
              ))}
            </ToggleButtonGroup>
            {errors.size && <FormHelperText error>{errors.size}</FormHelperText>}
          </Box>

          <Box>
            <AiLabel>{t('form.colors')}</AiLabel>
            <ColorPicker colors={form.colors} onChange={(colors) => set({ colors })} error={errors.colors} />
          </Box>

          <Box>
            <AiLabel>{t('form.features')}</AiLabel>
            <FeaturesField features={form.features} onChange={(features) => set({ features })} />
          </Box>

          <Box>
            <AiLabel>{t('myReports.edit.description')}</AiLabel>
            <TextField
              multiline
              minRows={3}
              maxRows={8}
              fullWidth
              value={form.description}
              onChange={(e) => set({ description: e.target.value })}
              slotProps={{ htmlInput: { 'aria-label': t('myReports.edit.description'), maxLength: 1000 } }}
            />
          </Box>

          <Box>
            <AiLabel>{t('form.notes')}</AiLabel>
            <TextField
              multiline
              minRows={3}
              fullWidth
              value={form.notes}
              onChange={(e) => set({ notes: e.target.value.slice(0, MAX_NOTES) })}
              helperText={`${form.notes.length} / ${MAX_NOTES}`}
              slotProps={{
                htmlInput: { 'aria-label': t('form.notesLabel'), maxLength: MAX_NOTES },
                formHelperText: { sx: { textAlign: 'right' } },
              }}
            />
          </Box>

          {serverError && <Alert severity="error">{serverError}</Alert>}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button color="secondary" onClick={onClose} disabled={saving}>{t('common.cancel')}</Button>
        <Button
          variant="contained"
          color="secondary"
          onClick={submit}
          disabled={saving}
          startIcon={saving ? <CircularProgress size={18} color="inherit" /> : null}
        >
          {saving ? t('myReports.edit.saving') : t('myReports.edit.save')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}