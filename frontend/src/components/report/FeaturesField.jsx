import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import { MAX_FEATURES } from '../../utils/reportForm'
import { useT } from '../../i18n/languageContext'

export default function FeaturesField({ features, onChange }) {
  const { t } = useT()
  const [draft, setDraft] = useState('')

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