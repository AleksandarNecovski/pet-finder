import Chip from '@mui/material/Chip'
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord'

import { useT } from '../../i18n/languageContext'

const CONFIG = {
  LOST: { labelKey: 'type.chipLOST', color: 'lost.main' },
  FOUND: { labelKey: 'type.chipFOUND', color: 'found.main' },
}

// Always shows text, not just color (accessibility)
export default function StatusChip({ type }) {
  const { t } = useT()
  const { labelKey, color } = CONFIG[type]
  return (
    <Chip
      size="small"
      label={t(labelKey)}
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