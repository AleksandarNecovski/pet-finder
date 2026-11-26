import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined'
import PetsOutlinedIcon from '@mui/icons-material/PetsOutlined'
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined'
import { buildSummary, reportTitle, sizeLabel, speciesLabel } from '../../utils/reports'
import { formatDateTime } from '../../utils/time'

import { useT } from '../../i18n/languageContext'

function InfoTile({ icon, label, children }) {
  return (
    <Box sx={{ p: 2, borderRadius: 3, bgcolor: 'action.hover', minWidth: 0 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary', mb: 0.5 }}>
        <Box sx={{ display: 'flex', color: 'primary.main' }}>{icon}</Box>
        <Typography variant="body2" fontWeight={600}>{label}</Typography>
      </Box>
      <Typography fontWeight={700} sx={{ overflowWrap: 'anywhere' }}>{children}</Typography>
    </Box>
  )
}

function Section({ title, children }) {
  return (
    <Box sx={{ mt: 3 }}>
      <Typography fontWeight={700} sx={{ mb: 0.5 }}>{title}</Typography>
      <Typography color="text.secondary" sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>
        {children}
      </Typography>
    </Box>
  )
}

export default function ReportInfo({ report }) {
  const { t } = useT()
  const isLost = report.type === 'LOST'
  const summary = buildSummary(report)
  const subtitle = [report.breed || speciesLabel(report.species), sizeLabel(report.size)].filter(Boolean).join(' · ')
  const place = report.address || `${report.lat.toFixed(4)}, ${report.lng.toFixed(4)}`

  return (
    <Paper sx={{ p: { xs: 2, sm: 3 } }}>
      <Typography variant="h4" component="h2" fontWeight={800} sx={{ fontSize: { xs: 28, sm: 34 } }}>
        {reportTitle(report)}
      </Typography>
      <Typography color="text.secondary">{subtitle}</Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 1.5,
          mt: 3,
        }}
      >
        <InfoTile icon={<CalendarTodayOutlinedIcon fontSize="small" />} label={isLost ? t('details.lost') : t('details.found')}>
          {formatDateTime(report.eventDate)}
        </InfoTile>
        <InfoTile icon={<PlaceOutlinedIcon fontSize="small" />} label={isLost ? t('details.lastSeen') : t('details.foundAt')}>
          {place}
        </InfoTile>
        <InfoTile icon={<PetsOutlinedIcon fontSize="small" />} label={t('details.features')}>
          {report.features?.length ? report.features.join(', ') : '—'}
        </InfoTile>
      </Box>

      {report.description && <Section title={t('details.description')}>{report.description}</Section>}
      {report.notes && <Section title={t('details.notes')}>{report.notes}</Section>}

      {summary && (
        <Box sx={{ mt: 3, p: 2, borderRadius: 3, bgcolor: 'rgba(124,92,255,0.08)' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'ai.main', mb: 0.5 }}>
            <AutoAwesomeIcon fontSize="small" />
            <Typography fontWeight={700}>{t('details.aiSummary')}</Typography>
          </Box>
          <Typography variant="body2" color="text.secondary">{summary}</Typography>
        </Box>
      )}
    </Paper>
  )
}