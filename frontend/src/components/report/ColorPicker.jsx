import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import FormHelperText from '@mui/material/FormHelperText'
import { COLOR_OPTIONS } from '../../utils/constants'
import { colorLabel } from '../../utils/reports'
import { useT } from '../../i18n/languageContext'

export default function ColorPicker({ colors, onChange, error }) {
  const { t } = useT()

  // Colors that are not in the quick-pick list (e.g. from the AI) still show up as chips
  const extra = colors
    .filter((c) => !COLOR_OPTIONS.some((o) => o.value === c))
    .map((c) => ({ value: c, hex: null }))
  const options = [...COLOR_OPTIONS, ...extra]

  const toggle = (value) =>
    onChange(colors.includes(value) ? colors.filter((c) => c !== value) : [...colors, value])

  return (
    <>
      <Box role="group" aria-label={t('form.colors')} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {options.map((o) => {
          const selected = colors.includes(o.value)
          return (
            <Chip
              key={o.value}
              label={colorLabel(o.value)}
              clickable
              variant="outlined"
              aria-pressed={selected}
              onClick={() => toggle(o.value)}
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
      {error && <FormHelperText error>{error}</FormHelperText>}
    </>
  )
}