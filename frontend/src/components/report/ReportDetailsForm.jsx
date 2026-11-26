import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import FormHelperText from '@mui/material/FormHelperText'
import InputAdornment from '@mui/material/InputAdornment'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import AiLabel from '../ai/AiLabel'
import StepActions from '../common/StepActions'
import { COLOR_OPTIONS, SIZES, SPECIES } from '../../utils/constants'
import { MAX_FEATURES, MAX_NOTES, toLocalInputValue } from '../../utils/reportForm'
import { colorLabel, sizeLabel, speciesLabel } from '../../utils/reports'

import { useT } from '../../i18n/languageContext'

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

function FeaturesField({ features, onChange }) {
  const [draft, setDraft] = useState('')
  const { t } = useT()

  const add = () => {
    const value = draft.trim()
    if (!value) return
    const exists = features.some((f) => f.toLowerCase() === value.toLowerCase())
    if (!exists && features.length < MAX_FEATURES) onChange([...features, value])
    setDraft('')
  }

  return (
    <>
      {features.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1.5 }}>
          {features.map((f) => (
            <Chip
              key={f}
              label={f}
              onDelete={() => onChange(features.filter((x) => x !== f))}
              sx={{
                bgcolor: 'rgba(124,92,255,0.12)', color: 'ai.main', height: 36,
                '& .MuiChip-deleteIcon': { color: 'ai.main', opacity: 0.7 },
              }}
            />
          ))}
        </Box>
      )}
      <TextField
        fullWidth
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault() // don't submit anything, just add the chip
            add()
          }
        }}
        onBlur={add}
        disabled={features.length >= MAX_FEATURES}
        placeholder={t('form.featurePlaceholder')}
        helperText={`${features.length} / ${MAX_FEATURES}`}
        slotProps={{
          htmlInput: { 'aria-label': t('form.featureLabel'), maxLength: 60 },
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <Button size="small" onClick={add} disabled={!draft.trim()}>{t('common.add')}</Button>
              </InputAdornment>
            ),
          },
        }}
      />
    </>
  )
}

export default function ReportDetailsForm({ form, aiFields, errors, onChange, onBack, onNext }) {
  const { t } = useT()
  const isLost = form.type === 'LOST'
  const isAi = (key) => aiFields.includes(key)
  const tint = (key) => (isAi(key) ? aiTint : undefined)

  // Colors from the AI that are not in the quick-pick list still show up as chips
  const extraColors = form.colors
    .filter((c) => !COLOR_OPTIONS.some((o) => o.value === c))
    .map((c) => ({ value: c, hex: null }))
  const colorOptions = [...COLOR_OPTIONS, ...extraColors]

  const toggleColor = (value) =>
    onChange({
      colors: form.colors.includes(value) ? form.colors.filter((c) => c !== value) : [...form.colors, value],
    })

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
          <Box role="group" aria-label={t('form.colors')} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {colorOptions.map((o) => {
              const selected = form.colors.includes(o.value)
              return (
                <Chip
                  key={o.value}
                  label={colorLabel(o.value)}
                  clickable
                  variant="outlined"
                  aria-pressed={selected}
                  onClick={() => toggleColor(o.value)}
                  icon={
                    <Box
                      component="span"
                      sx={{ width: 14, height: 14, borderRadius: '50%', bgcolor: o.hex ?? 'action.disabled', border: 1, borderColor: 'divider' }}
                    />
                  }
                  sx={{
                    height: { xs: 44, md: 36 }, borderRadius: 99, fontWeight: 600,
                    bgcolor: selected ? 'rgba(242,107,58,0.12)' : 'background.paper',
                    borderColor: selected ? 'primary.main' : 'divider',
                    color: selected ? 'primary.main' : 'text.primary',
                    '& .MuiChip-icon': { ml: 1.25 },
                  }}
                />
              )
            })}
          </Box>
          {errors.colors && <FormHelperText error>{errors.colors}</FormHelperText>}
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