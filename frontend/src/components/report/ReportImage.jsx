import { useState } from 'react'
import Box from '@mui/material/Box'
import { speciesLabel } from '../../utils/reports'

const EMOJI = { DOG: '🐶', CAT: '🐱' }

// Use key={report.id} where this is rendered, so a failed image doesn't carry over
export default function ReportImage({ report }) {
  const [failed, setFailed] = useState(false)
  const label = [speciesLabel(report.species), report.breed].filter(Boolean).join(', ')

  if (report.imageUrl && !failed) {
    return (
      <Box
        component="img"
        src={report.imageUrl}
        alt={label}
        onError={() => setFailed(true)}
        sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover', bgcolor: 'action.hover' }}
      />
    )
  }

  return (
    <Box
      role="img"
      aria-label={label}
      sx={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 'clamp(48px, 10vw, 110px)',
        bgcolor: `petTint.${EMOJI[report.species] ? report.species : 'OTHER'}`, // from the theme, differs in dark mode
      }}
    >
      {EMOJI[report.species] ?? '🐾'}
    </Box>
  )
}