import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'

export default function Segmented({ options, value, onChange, label }) {
  return (
    <Box
      role="group"
      aria-label={label}
      sx={{
        display: 'inline-flex', gap: 0.5, p: 0.5, borderRadius: 99, maxWidth: '100%',
        bgcolor: 'background.paper', border: 1, borderColor: 'divider',
      }}
    >
      {options.map((o) => {
        const selected = value === o.value
        return (
          <ButtonBase
            key={o.value}
            onClick={() => onChange(o.value)}
            aria-pressed={selected}
            sx={{
              typography: 'body2', fontWeight: 600, whiteSpace: 'nowrap',
              px: 2.5, minHeight: 44, borderRadius: 99,
              bgcolor: selected ? 'secondary.main' : 'transparent',
              color: selected ? 'secondary.contrastText' : 'text.primary',
            }}
          >
            {o.label}
          </ButtonBase>
        )
      })}
    </Box>
  )
}