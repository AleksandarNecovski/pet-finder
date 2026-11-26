import { Fragment } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import PetAvatar from './PetAvatar'
import StatusChip from './StatusChip'
import { colorLabel, reportTitle, sizeLabel, speciesLabel } from '../../utils/reports'
import { formatDateTime } from '../../utils/time'

import { useT } from '../../i18n/languageContext'

export default function ReportReview({ form, photoUrl }) {
  const { t } = useT()
  const isLost = form.type === 'LOST'
  const report = { ...form, name: isLost ? form.name : null, imageUrl: photoUrl }

  const rows = [
    [t('review.species'), [speciesLabel(form.species), form.breed].filter(Boolean).join(' · ')],
    [t('review.size'), sizeLabel(form.size)],
    [t('review.colors'), form.colors.map(colorLabel).join(', ')],
    [t('review.features'), form.features.join(', ')],
    [isLost ? t('review.lostOn') : t('review.foundOn'), formatDateTime(form.eventDate)],
    [t('review.location'), form.address || `${form.lat.toFixed(5)}, ${form.lng.toFixed(5)}`],
    [t('review.description'), form.description],
    [t('review.notes'), form.notes],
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
        {t('review.info')}
      </Alert>
    </>
  )
}