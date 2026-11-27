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
import { capitalize } from '../../utils/reports'
import { getErrorMessage } from '../../utils/validation'

// Render with key={report.id}, so the form starts from the right report
export default function EditReportDialog({ report, onClose, onSave }) {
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
    if (!form.size) next.size = 'Choose a size'
    if (form.colors.length === 0) next.colors = 'Pick at least one color'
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
      setServerError(getErrorMessage(err, 'Could not save the changes. Please try again.'))
      setSaving(false)
    }
  }

  return (
    <Dialog open onClose={saving ? undefined : onClose} fullScreen={fullScreen} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 700 }}>Edit report</DialogTitle>
      <DialogContent dividers>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Species, type and location can&apos;t be changed, because matching depends on them. If one of
          them is wrong, create a new report.
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {isLost && (
            <Box>
              <AiLabel>Pet&apos;s name (optional)</AiLabel>
              <TextField
                fullWidth
                value={form.name}
                onChange={(e) => set({ name: e.target.value })}
                slotProps={{ htmlInput: { 'aria-label': "Pet's name", maxLength: 40 } }}
              />
            </Box>
          )}

          <Box>
            <AiLabel>Breed</AiLabel>
            <TextField
              fullWidth
              value={form.breed}
              onChange={(e) => set({ breed: e.target.value })}
              slotProps={{ htmlInput: { 'aria-label': 'Breed', maxLength: 60 } }}
            />
          </Box>

          <Box>
            <AiLabel>Size</AiLabel>
            <ToggleButtonGroup
              exclusive
              fullWidth
              value={form.size}
              onChange={(_, value) => value && set({ size: value })}
              aria-label="Size"
              sx={{ '& .MuiToggleButton-root': { minHeight: 48, textTransform: 'none', fontWeight: 600 } }}
            >
              {SIZES.map((s) => (
                <ToggleButton key={s} value={s}>{capitalize(s)}</ToggleButton>
              ))}
            </ToggleButtonGroup>
            {errors.size && <FormHelperText error>{errors.size}</FormHelperText>}
          </Box>

          <Box>
            <AiLabel>Colors</AiLabel>
            <ColorPicker colors={form.colors} onChange={(colors) => set({ colors })} error={errors.colors} />
          </Box>

          <Box>
            <AiLabel>Distinctive features</AiLabel>
            <FeaturesField features={form.features} onChange={(features) => set({ features })} />
          </Box>

          <Box>
            <AiLabel>Description</AiLabel>
            <TextField
              multiline
              minRows={3}
              maxRows={8}
              fullWidth
              value={form.description}
              onChange={(e) => set({ description: e.target.value })}
              slotProps={{ htmlInput: { 'aria-label': 'Description', maxLength: 1000 } }}
            />
          </Box>

          <Box>
            <AiLabel>Additional information (optional)</AiLabel>
            <TextField
              multiline
              minRows={3}
              fullWidth
              value={form.notes}
              onChange={(e) => set({ notes: e.target.value.slice(0, MAX_NOTES) })}
              helperText={`${form.notes.length} / ${MAX_NOTES}`}
              slotProps={{
                htmlInput: { 'aria-label': 'Additional information', maxLength: MAX_NOTES },
                formHelperText: { sx: { textAlign: 'right' } },
              }}
            />
          </Box>

          {serverError && <Alert severity="error">{serverError}</Alert>}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button color="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
        <Button
          variant="contained"
          color="secondary"
          onClick={submit}
          disabled={saving}
          startIcon={saving ? <CircularProgress size={18} color="inherit" /> : null}
        >
          {saving ? 'Saving…' : 'Save changes'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}