import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'

const OPTIONS = [
  { value: 'LOST', label: 'I lost a pet', color: 'lost.main', tint: 'rgba(229,72,77,0.10)' },
  { value: 'FOUND', label: 'I found a pet', color: 'found.main', tint: 'rgba(31,157,97,0.10)' },
]

export default function ReportTypeToggle({ value, onChange }) {
  return (
    <Box
      role="group"
      aria-label="Report type"
      sx={{
        display: 'inline-flex', gap: 0.5, p: 0.5, borderRadius: 99, maxWidth: '100%',
        bgcolor: 'background.paper', border: 1, borderColor: 'divider',
      }}
    >
      {OPTIONS.map((o) => {
        const selected = value === o.value
        return (
          <ButtonBase
            key={o.value}
            onClick={() => onChange(o.value)}
            aria-pressed={selected}
            sx={{
              typography: 'body2', fontWeight: 700, whiteSpace: 'nowrap',
              display: 'flex', alignItems: 'center', gap: 1,
              px: 2.5, minHeight: 44, borderRadius: 99,
              border: 1, borderColor: selected ? o.color : 'transparent',
              bgcolor: selected ? o.tint : 'transparent',
              color: selected ? o.color : 'text.primary',
            }}
          >
            <Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: o.color }} />
            {o.label}
          </ButtonBase>
        )
      })}
    </Box>
  )
}