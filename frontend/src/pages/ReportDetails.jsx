import { useState } from 'react'
import { Link as RouterLink, useLocation, useNavigate, useParams } from 'react-router-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Skeleton from '@mui/material/Skeleton'
import Snackbar from '@mui/material/Snackbar'
import Typography from '@mui/material/Typography'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined'
import { useAuth } from '../auth/useAuth'
import MiniMap from '../components/map/MiniMap'
import MatchesCard from '../components/match/MatchesCard'
import OwnerCard from '../components/report/OwnerCard'
import ReportImage from '../components/report/ReportImage'
import ReportInfo from '../components/report/ReportInfo'
import StatusChip from '../components/report/StatusChip'
import { useMatches } from '../hooks/useMatches'
import { useReport } from '../hooks/useReport'
import { reportTitle } from '../utils/reports'
import { shareReport } from '../utils/share'
import { timeAgo } from '../utils/time'

import { useT } from '../i18n/languageContext'
import { HeaderToggles } from '../layout/PreferenceToggles'

// Position of a block, which can differ between mobile and desktop
function Slot({ order, children }) {
  return <Box sx={{ order, minWidth: 0 }}>{children}</Box>
}

const columnSx = { display: { xs: 'contents', md: 'flex' }, flexDirection: 'column', gap: 3, minWidth: 0 }

export default function ReportDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user, isAuthenticated } = useAuth()
  const { report, loading, error, reload } = useReport(id)
  const [toast, setToast] = useState('')
  const { t } = useT()

  // Only the owner of a report sees and decides on its matches
  const isOwner = !!report && isAuthenticated && report.userId === user?.id
  const matchState = useMatches(report?.id, isOwner)

  const notFound = error?.response?.status === 404 || (!loading && !error && !report)

  // If the page was opened from a shared link, there's no history to go back to
  const goBack = () => (location.key !== 'default' ? navigate(-1) : navigate('/explore'))

  const handleShare = async () => {
    if ((await shareReport(report)) === 'copied') setToast(t('common.linkCopied'))
  }

  const title = report ? `${reportTitle(report)}${report.breed ? ` · ${report.breed}` : ''}` : t('details.report')
  const subtitle = report
    ? [
        t(`type.${report.type}`),
        report.address?.split(',')[0],
        timeAgo(report.createdAt),
      ].filter(Boolean).join(' · ')
    : ''

  let content
  if (loading) {
    content = (
      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '7fr 5fr' } }}>
        <Skeleton variant="rounded" height={360} />
        <Skeleton variant="rounded" height={240} />
      </Box>
    )
  } else if (notFound) {
    content = (
      <Paper sx={{ p: 4, textAlign: 'center', maxWidth: 480, mx: 'auto' }}>
        <Typography sx={{ fontSize: 40 }}>🐾</Typography>
        <Typography variant="h6" fontWeight={700}>{t('details.notFoundTitle')}</Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>{t('details.notFoundText')}</Typography>
        <Button component={RouterLink} to="/explore" variant="contained">{t('details.backToExplore')}</Button>
      </Paper>
    )
  } else if (error) {
    content = (
      <Alert severity="error" action={<Button color="inherit" size="small" onClick={reload}>{t('common.retry')}</Button>}>
        {t('details.loadError')}
      </Alert>
    )
  } else {
    content = (
      <>
        {report.status === 'RESOLVED' && (
          <Alert severity="success" sx={{ mb: 3 }}>{t('details.resolved')}</Alert>
        )}
        <Box
          sx={{
            display: { xs: 'flex', md: 'grid' },
            flexDirection: 'column',
            gap: 3,
            gridTemplateColumns: { md: 'minmax(0, 7fr) minmax(0, 5fr)' },
            alignItems: { md: 'start' },
          }}
        >
          <Box sx={columnSx}>
            <Slot order={1}>
              <Paper sx={{ position: 'relative', overflow: 'hidden', aspectRatio: '16 / 10' }}>
                <ReportImage key={report.id} report={report} />
                <Box sx={{ position: 'absolute', top: 16, left: 16 }}>
                  <StatusChip type={report.type} />
                </Box>
              </Paper>
            </Slot>
            <Slot order={{ xs: 3, md: 2 }}>
              <ReportInfo report={report} />
            </Slot>
          </Box>

          <Box sx={columnSx}>
            <Slot order={{ xs: 4, md: 1 }}>
              <OwnerCard report={report} isOwner={isOwner} />
            </Slot>
            <Slot order={{ xs: 5, md: 2 }}>
              <MiniMap key={report.id} report={report} />
            </Slot>
            {isOwner && (
              <Slot order={{ xs: 2, md: 3 }}>
                <MatchesCard
                  matches={matchState.matches}
                  loading={matchState.loading}
                  loadError={matchState.error}
                  reportId={report.id}
                  onStatusChange={matchState.setStatus}
                />
              </Slot>
            )}
          </Box>
        </Box>
      </>
    )
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1280, mx: 'auto' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <IconButton
          aria-label={t('common.back')}
          onClick={goBack}
          sx={{ bgcolor: 'background.paper', border: 1, borderColor: 'divider' }}
        >
          <ArrowBackIcon />
        </IconButton>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="h5" component="h1" fontWeight={700} noWrap>{title}</Typography>
          {subtitle && <Typography variant="body2" color="text.secondary" noWrap>{subtitle}</Typography>}
        </Box>
        <HeaderToggles />
        {report && (
          <IconButton
            aria-label={t('common.share')}
            onClick={handleShare}
            sx={{ bgcolor: 'background.paper', border: 1, borderColor: 'divider' }}
          >
            <ShareOutlinedIcon />
          </IconButton>
        )}
      </Box>

      {content}

      <Snackbar
        open={!!toast}
        message={toast}
        autoHideDuration={2500}
        onClose={() => setToast('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  )
}