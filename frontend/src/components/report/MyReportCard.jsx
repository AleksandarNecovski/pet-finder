import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import CheckIcon from '@mui/icons-material/Check'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined'
import ReportImage from './ReportImage'
import StatusChip from './StatusChip'
import { reportTitle, speciesLabel } from '../../utils/reports'
import { timeAgo } from '../../utils/time'
import { useT } from '../../i18n/languageContext'

export default function MyReportCard({ report, onEdit, onResolve }) {
  const { t } = useT()
  const isLost = report.type === 'LOST'
  const active = report.status === 'ACTIVE'
  const title = reportTitle(report)
  const place = report.address?.split(',')[0]
  const newMatches = report.newMatchCount ?? 0

  return (
    <Card sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
      <CardActionArea component={RouterLink} to={`/reports/${report.id}`} sx={{ p: 1.5, pb: 0 }}>
        <Box sx={{ position: 'relative', aspectRatio: '4 / 3', borderRadius: 3, overflow: 'hidden' }}>
          <ReportImage key={report.id} report={report} />
          <Box sx={{ position: 'absolute', top: 12, left: 12, right: 12, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <StatusChip type={report.type} />
            {active && newMatches > 0 && (
              <Chip
                size="small"
                icon={<AutoAwesomeIcon />}
                label={t('myReports.card.newMatches', { count: newMatches })}
                sx={{ bgcolor: 'background.paper', color: 'ai.main', fontWeight: 700, '& .MuiChip-icon': { color: 'ai.main' } }}
              />
            )}
          </Box>
        </Box>
        <Box sx={{ pt: 2 }}>
          <Typography variant="h6" component="h2" fontWeight={700} noWrap>{title}</Typography>
          <Typography color="text.secondary" noWrap>
            {[report.breed || speciesLabel(report.species), place].filter(Boolean).join(' · ')}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary', mt: 1 }}>
            <ScheduleOutlinedIcon sx={{ fontSize: 16 }} />
            <Typography variant="body2">{timeAgo(report.createdAt)}</Typography>
          </Box>
        </Box>
      </CardActionArea>

      <Box
        sx={{
          mx: 1.5, mt: 2, px: 2, py: 1.25, borderRadius: 3, bgcolor: 'action.hover',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}
      >
        <Typography variant="body2" color="text.secondary" fontWeight={600}>{t('myReports.card.status')}</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: active ? 'found.main' : 'text.disabled' }} />
          <Typography variant="body2" fontWeight={700}>{active ? t('myReports.card.active') : t('myReports.card.resolved')}</Typography>
        </Box>
      </Box>

      {active ? (
        <Box sx={{ display: 'flex', gap: 1, p: 1.5 }}>
          <Button
            variant="outlined"
            color="secondary"
            startIcon={<EditOutlinedIcon />}
            onClick={() => onEdit(report)}
            aria-label={t('myReports.card.editAria', { title })}
            sx={{ flex: 1 }}
          >
            {t('myReports.card.edit')}
          </Button>
          <Button
            variant="contained"
            color="success"
            startIcon={<CheckIcon />}
            onClick={() => onResolve(report)}
            aria-label={t(isLost ? 'myReports.card.foundAria' : 'myReports.card.returnedAria', { title })}
            sx={{ flex: 1.3 }}
          >
            {isLost ? t('myReports.card.found') : t('myReports.card.returned')}
          </Button>
        </Box>
      ) : (
        <Box sx={{ pb: 1.5 }} />
      )}
    </Card>
  )
}