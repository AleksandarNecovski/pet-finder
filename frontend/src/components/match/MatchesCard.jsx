import { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'
import LinearProgress from '@mui/material/LinearProgress'
import Paper from '@mui/material/Paper'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import CheckIcon from '@mui/icons-material/Check'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import ReportImage from '../report/ReportImage'
import StatusChip from '../report/StatusChip'
import { formatDistance } from '../../utils/distance'
import { formatDays, matchBreakdown } from '../../utils/matches'
import { reportTitle } from '../../utils/reports'
import { formatShortDate } from '../../utils/time'
import { getErrorMessage } from '../../utils/validation'
import { api } from '../../api'

import { useT } from '../../i18n/languageContext'

const BLUE = '#2F80ED'

function ScoreRing({ value }) {
  const { t } = useT()
  const pct = Math.round(value * 100)
  const size = { xs: 76, sm: 92 }
  return (
    <Box
      role="img"
      aria-label={t('matches.percentMatch', { pct })}
      sx={{
        position: 'relative', width: size, height: size, borderRadius: '50%',
        bgcolor: 'background.paper', boxShadow: 3,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <Box sx={{ position: 'absolute', top: 6, left: 6, right: 6, bottom: 6 }}>
        <CircularProgress
          variant="determinate" value={100} size="100%" thickness={4}
          sx={{ position: 'absolute', top: 0, left: 0, color: 'rgba(124,92,255,0.15)' }}
        />
        <CircularProgress
          variant="determinate" value={pct} size="100%" thickness={4}
          sx={{ position: 'absolute', top: 0, left: 0, color: 'ai.main' }}
        />
      </Box>
      <Typography fontWeight={800} sx={{ position: 'relative', fontSize: { xs: 18, sm: 22 }, lineHeight: 1 }}>
        {pct}%
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ position: 'relative', fontSize: 10 }}>
        {t('matches.match')}
      </Typography>
    </Box>
  )
}

function ScoreBar({ label, value, color }) {
  const pct = Math.round(value * 100)
  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mb: 0.5 }}>
        <Typography variant="body2" fontWeight={600}>{label}</Typography>
        <Typography variant="body2" fontWeight={600}>{pct}%</Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={pct}
        aria-label={label}
        sx={{
          height: 8, borderRadius: 4, bgcolor: 'action.hover',
          '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 4 },
        }}
      />
    </Box>
  )
}

function MatchSide({ report, reportId }) {
  const { t } = useT()
  const label =
    report.id === reportId
      ? t('matches.yourReport', { title: reportTitle(report) })
      : `${t(`type.${report.type}`)} · ${report.contact?.name ?? ''}`
  const place = report.address?.split(',')[0]

  return (
    <Box sx={{ minWidth: 0 }}>
      <Box sx={{ position: 'relative', aspectRatio: '1 / 1', borderRadius: 3, overflow: 'hidden' }}>
        <ReportImage report={report} />
        <Box sx={{ position: 'absolute', top: 8, left: 8 }}>
          <StatusChip type={report.type} />
        </Box>
      </Box>
      <Typography fontWeight={700} noWrap sx={{ mt: 1 }}>{label}</Typography>
      <Typography variant="body2" color="text.secondary" noWrap>
        {[formatShortDate(report.eventDate), place].filter(Boolean).join(' · ')}
      </Typography>
    </Box>
  )
}

export default function MatchesCard({ matches, loading, loadError, reportId, onStatusChange }) {
  const [index, setIndex] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { t } = useT()

  const visible = matches.filter((m) => m.status !== 'REJECTED').sort((a, b) => b.score - a.score)
  const position = Math.min(index, Math.max(visible.length - 1, 0))
  const current = visible[position]
  const newCount = visible.filter((m) => m.status === 'NEW').length

  const goTo = (i) => {
    setError('')
    setIndex(i)
  }

  const decide = async (status) => {
    setBusy(true)
    setError('')
    try {
      await api.updateMatch(current.id, status)
      onStatusChange(current.id, status)
    } catch (err) {
      setError(getErrorMessage(err, t('common.genericError')))
    } finally {
      setBusy(false)
    }
  }

  let body
  if (loading) {
    body = <Skeleton variant="rounded" height={280} />
  } else if (loadError) {
    body = <Alert severity="error">{t('matches.loadError')}</Alert>
  } else if (!current) {
    body = (
      <Typography color="text.secondary">
        {t('matches.none')}
      </Typography>
    )
  } else {
    const parts = matchBreakdown(current)
    const other = current.lostReport.id === reportId ? current.foundReport : current.lostReport

    body = (
      <>
        <Box sx={{ position: 'relative' }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
            <MatchSide key={current.lostReport.id} report={current.lostReport} reportId={reportId} />
            <MatchSide key={current.foundReport.id} report={current.foundReport} reportId={reportId} />
          </Box>
          {/* Centered on the two photos (not on the captions below them) */}
          <Box
            sx={{
              position: 'absolute', top: 0, left: 0, right: 0, aspectRatio: '2 / 1',
              display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none',
            }}
          >
            <ScoreRing value={current.score} />
          </Box>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 2 }}>
          <ScoreBar label={t('matches.scoreLook')} value={parts.description} color="ai.main" />
          <ScoreBar label={t('matches.scoreDistance', { distance: formatDistance(current.distanceM) })} value={parts.distance} color={BLUE} />
          <ScoreBar label={t('matches.scoreTime', { days: formatDays(parts.days) })} value={parts.time} color="#1F9D61" />
        </Box>

        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}

        {current.status === 'CONFIRMED' ? (
          <Box sx={{ mt: 2 }}>
            <Alert severity="success" sx={{ mb: 1.5 }}>{t('matches.confirmed')}</Alert>
            <Button component={RouterLink} to={`/reports/${other.id}`} variant="contained" color="success" fullWidth>
              {t('matches.openContact')}
            </Button>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 3 }}>
            <Button
              variant="outlined"
              color="secondary"
              size="large"
              disabled={busy}
              onClick={() => decide('REJECTED')}
              sx={{ flex: '1 1 130px' }}
            >
              {t('matches.notMatch')}
            </Button>
            <Button
              variant="contained"
              color="success"
              size="large"
              disabled={busy}
              onClick={() => decide('CONFIRMED')}
              startIcon={busy ? <CircularProgress size={18} color="inherit" /> : <CheckIcon />}
              sx={{ flex: '1 1 170px' }}
            >
              {t('matches.confirm')}
            </Button>
          </Box>
        )}
      </>
    )
  }

  return (
    <Paper sx={{ p: { xs: 2, sm: 3 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2, flexWrap: 'wrap' }}>
        <AutoAwesomeIcon sx={{ color: 'ai.main' }} />
        <Typography variant="h6" component="h2" fontWeight={700}>{t('matches.title')}</Typography>
        {newCount > 0 && (
          <Chip size="small" label={t('matches.newCount', { count: newCount })} sx={{ bgcolor: 'ai.main', color: '#fff' }} />
        )}
        {visible.length > 1 && (
          <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center' }}>
            <IconButton aria-label={t('matches.previous')} disabled={position === 0} onClick={() => goTo(position - 1)}>
              <ChevronLeftIcon />
            </IconButton>
            <Typography variant="body2" color="text.secondary" fontWeight={600} aria-live="polite">
              {position + 1} / {visible.length}
            </Typography>
            <IconButton
              aria-label={t('matches.next')}
              disabled={position === visible.length - 1}
              onClick={() => goTo(position + 1)}
            >
              <ChevronRightIcon />
            </IconButton>
          </Box>
        )}
      </Box>
      {body}
    </Paper>
  )
}