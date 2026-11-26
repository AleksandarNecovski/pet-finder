import { useState } from 'react'
import Box from '@mui/material/Box'
import { speciesLabel } from '../../utils/reports'

const EMOJI = { DOG: '🐶', CAT: '🐱' }


export default function PetAvatar({ report, size = 88 }) {
  const [failed, setFailed] = useState(false)
  const species = report.species
  const label = [speciesLabel(report.species), report.breed].filter(Boolean).join(', ')

  if (report.imageUrl && !failed) {
    return (
      <Box
        component="img"
        src={report.imageUrl}
        alt={label}
        onError={() => setFailed(true)}
        sx={{ width: size, height: size, borderRadius: 2, objectFit: 'cover', flexShrink: 0, bgcolor: 'action.hover' }}
      />
    )
  }

  return (
    <Box
      role="img"
      aria-label={label}
      sx={{
        width: size,
        height: size,
        borderRadius: 2,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.5,
        bgcolor: `petTint.${EMOJI[species] ? species : 'OTHER'}`, // from the theme, differs in dark mode
      }}
    >
      {EMOJI[species] ?? '🐾'}
    </Box>
  )
}