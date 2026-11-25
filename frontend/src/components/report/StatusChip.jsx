import Chip from '@mui/material/Chip'
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord'

const CONFIG = {
  LOST: { label: 'LOST', color: 'lost.main' },
  FOUND: { label: 'FOUND', color: 'found.main' },
}

// Always shows text, not just color (accessibility)
export default function StatusChip({ type }) {
  const { label, color } = CONFIG[type]
  return (
    <Chip
      size="small"
      label={label}
      icon={<FiberManualRecordIcon sx={{ fontSize: 10 }} />}
      sx={{
        bgcolor: color,
        color: '#fff',
        fontWeight: 700,
        letterSpacing: 0.4,
        '& .MuiChip-icon': { color: '#fff' },
      }}
    />
  )
}