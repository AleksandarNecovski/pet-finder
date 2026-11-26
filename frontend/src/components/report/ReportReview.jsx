import { Fragment } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import PetAvatar from './PetAvatar'
import StatusChip from './StatusChip'
import { capitalize, reportTitle } from '../../utils/reports'
import { formatDateTime } from '../../utils/time'

export default function ReportReview({ form, photoUrl }) {
  const isLost = form.type === 'LOST'
  const report = { ...form, name: isLost ? form.name : null, imageUrl: photoUrl }

  const rows = [
    ['Species', [capitalize(form.species), form.breed].filter(Boolean).join(' · ')],
    ['Size', capitalize(form.size)],
    ['Colors', form.colors.map(capitalize).join(', ')],
    ['Features', form.features.join(', ')],
    [isLost ? 'Lost on' : 'Found on', formatDateTime(form.eventDate)],
    ['Location', form.address || `${form.lat.toFixed(5)}, ${form.lng.toFixed(5)}`],
    ['Description', form.description],
    ['Notes', form.notes],
  ].filter(([, value]) => value)

  return (
    <>
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 3 }}>
        <PetAvatar report={report} size={96} />
        <Box sx={{ minWidth: 0 }}>
          <StatusChip type={form.type} />
          <Typography variant="h6" fontWeight={700} noWrap sx={{ mt: 0.5 }}>{reportTitle(report)}</Typography>
          {form.breed && <Typography color="text.secondary" noWrap>{form.breed}</Typography>}
        </Box>
      </Box>

      <Box
        component="dl"
        sx={{ m: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '130px 1fr' }, rowGap: 1.5, columnGap: 2 }}
      >
        {rows.map(([label, value]) => (
          <Fragment key={label}>
            <Typography component="dt" color="text.secondary" fontWeight={600}>{label}</Typography>
            <Typography component="dd" sx={{ m: 0, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{value}</Typography>
          </Fragment>
        ))}
      </Box>

      <Alert
        severity="info"
        icon={<AutoAwesomeIcon fontSize="inherit" />}
        sx={{ mt: 3, bgcolor: 'rgba(124,92,255,0.08)', color: 'text.primary', '& .MuiAlert-icon': { color: 'ai.main' } }}
      >
        After you publish, we automatically search for matching reports within 5 km from the last 30 days.
        If we find a likely match, you&apos;ll be notified in the app and by email.
      </Alert>
    </>
  )
}