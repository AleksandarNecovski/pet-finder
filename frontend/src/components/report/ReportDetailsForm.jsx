import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import FormHelperText from '@mui/material/FormHelperText'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import AiLabel from '../ai/AiLabel'
import StepActions from '../common/StepActions'
import { SIZES, SPECIES } from '../../utils/constants'
import { MAX_NOTES, toLocalInputValue } from '../../utils/reportForm'
import { sizeLabel, speciesLabel } from '../../utils/reports'
import { useT } from '../../i18n/languageContext'
import ColorPicker from './ColorPicker'
import FeaturesField from './FeaturesField'

// Light purple look for fields the AI filled in
const aiTint = {
  '& .MuiOutlinedInput-root': {
    bgcolor: 'rgba(124,92,255,0.06)',
    '& fieldset': { borderColor: 'rgba(124,92,255,0.45)' },
  },
}

function Field({ label, ai, sx, children }) {
  return (
    <Box sx={sx}>
      <AiLabel ai={ai}>{label}</AiLabel>
      {children}
    </Box>
  )
}

export default function ReportDetailsForm({ form, aiFields, errors, onChange, onBack, onNext }) {
  const { t } = useT()
  const isLost = form.type === 'LOST'
  const isAi = (key) => aiFields.includes(key)
  const tint = (key) => (isAi(key) ? aiTint : undefined)

  return (
    <Paper sx={{ p: { xs: 2, sm: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography variant="h5" component="h2" fontWeight={700}>
            {aiFields.length ? t('form.aiTitle') : t('form.manualTitle')}
          </Typography>
          <Typography color="text.secondary">
            {aiFields.length ? t('form.aiText') : t('form.manualText')}
          </Typography>
        </Box>
        {aiFields.length > 0 && (
          <Chip
            icon={<AutoAwesomeIcon />}
            label={t('form.filled', { count: aiFields.length })}
            sx={{ bgcolor: 'rgba(124,92,255,0.12)', color: 'ai.main', '& .MuiChip-icon': { color: 'ai.main' } }}
          />
        )}
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
          gap: { xs: 2.5, sm: 3 },
          mt: 3,
        }}
      >
        <Field label={t('form.species')} ai={isAi('species')}>
          <TextField
            select
            fullWidth
            value={form.species}
            onChange={(e) => onChange({ species: e.target.value })}
            error={!!errors.species}
            helperText={errors.species}
            sx={tint('species')}
            slotProps={{
              htmlInput: { 'aria-label': t('form.species') },
              select: {
                displayEmpty: true,
                renderValue: (v) =>
                  v ? speciesLabel(v) : <Typography component="span" color="text.secondary">{t('form.chooseSpecies')}</Typography>,
              },
            }}
          >
            {SPECIES.map((s) => (
              <MenuItem key={s} value={s}>{speciesLabel(s)}</MenuItem>
            ))}
          </TextField>
        </Field>

        <Field label={t('form.breed')} ai={isAi('breed')}>
          <TextField
            fullWidth
            value={form.breed}
            onChange={(e) => onChange({ breed: e.target.value })}
            placeholder={t('form.breedPlaceholder')}
            sx={tint('breed')}
            slotProps={{ htmlInput: { 'aria-label': t('form.breed'), maxLength: 60 } }}
          />
        </Field>

        <Field label={t('form.size')} ai={isAi('size')} sx={{ gridColumn: { sm: isLost ? 'auto' : '1 / -1' } }}>
          <ToggleButtonGroup
            exclusive
            fullWidth
            value={form.size}
            onChange={(_, value) => value && onChange({ size: value })}
            aria-label={t('form.size')}
            sx={{
              '& .MuiToggleButton-root': { minHeight: 48, textTransform: 'none', fontWeight: 600 },
              ...(isAi('size') && { bgcolor: 'rgba(124,92,255,0.06)' }),
            }}
          >
            {SIZES.map((s) => (
              <ToggleButton key={s} value={s}>{sizeLabel(s)}</ToggleButton>
            ))}
          </ToggleButtonGroup>
          {errors.size && <FormHelperText error>{errors.size}</FormHelperText>}
        </Field>

        {isLost && (
          <Field label={t('form.name')}>
            <TextField
              fullWidth
              value={form.name}
              onChange={(e) => onChange({ name: e.target.value })}
              placeholder={t('form.namePlaceholder')}
              slotProps={{ htmlInput: { 'aria-label': t('form.nameLabel'), maxLength: 40 } }}
            />
          </Field>
        )}

        <Field label={t('form.colors')} ai={isAi('colors')}>
          <ColorPicker colors={form.colors} onChange={(colors) => onChange({ colors })} error={errors.colors} />
        </Field>

        <Field label={isLost ? t('form.whenLost') : t('form.whenFound')}>
          <TextField
            fullWidth
            type="datetime-local"
            value={form.eventDate}
            onChange={(e) => onChange({ eventDate: e.target.value })}
            error={!!errors.eventDate}
            helperText={errors.eventDate}
            slotProps={{ htmlInput: { 'aria-label': isLost ? t('form.dateLost') : t('form.dateFound'), max: toLocalInputValue() } }}
          />
        </Field>

        <Field label={t('form.features')} ai={isAi('features')} sx={{ gridColumn: { sm: '1 / -1' } }}>
          <FeaturesField features={form.features} onChange={(features) => onChange({ features })} />
        </Field>

        <Field label={t('form.notes')} sx={{ gridColumn: { sm: '1 / -1' } }}>
          <TextField
            multiline
            minRows={3}
            fullWidth
            value={form.notes}
            onChange={(e) => onChange({ notes: e.target.value.slice(0, MAX_NOTES) })}
            placeholder={t('form.notesPlaceholder')}
            helperText={`${form.notes.length} / ${MAX_NOTES}`}
            slotProps={{
              htmlInput: { 'aria-label': t('form.notesLabel'), maxLength: MAX_NOTES },
              formHelperText: { sx: { textAlign: 'right' } },
            }}
          />
        </Field>
      </Box>

      <StepActions onBack={onBack} onNext={onNext} nextLabel={t('form.continueToLocation')} />
    </Paper>
  )
}