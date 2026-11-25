import { useState } from 'react'
import Box from '@mui/material/Box'
import { capitalize } from '../../utils/reports'

const EMOJI = { DOG: '🐶', CAT: '🐱' }
const TINT = { DOG: '#FDE6DA', CAT: '#E6E8F5' }


export default function PetAvatar({ report, size = 88 }) {
  const [failed, setFailed] = useState(false)
  const species = report.species
  const label = [capitalize(report.species), report.breed].filter(Boolean).join(', ')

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
        bgcolor: TINT[species] ?? '#EEF0F3',
      }}
    >
      {EMOJI[species] ?? '🐾'}
    </Box>
  )
}