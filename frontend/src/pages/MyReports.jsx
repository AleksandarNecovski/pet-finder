import { useMemo, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Select from '@mui/material/Select'
import Skeleton from '@mui/material/Skeleton'
import Snackbar from '@mui/material/Snackbar'
import Typography from '@mui/material/Typography'
import AddIcon from '@mui/icons-material/Add'
import { api } from '../api'
import { useAuth } from '../auth/useAuth'
import ConfirmDialog from '../components/common/ConfirmDialog'
import Segmented from '../components/common/Segmented'
import EditReportDialog from '../components/report/EditReportDialog'
import MyReportCard from '../components/report/MyReportCard'
import ProfileSummary from '../components/report/ProfileSummary'
import { useMyReports } from '../hooks/useMyReports'
import { useT } from '../i18n/languageContext'
import { HeaderToggles } from '../layout/PreferenceToggles'
import { reportTitle } from '../utils/reports'
import { getErrorMessage } from '../utils/validation'

const gridSx = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
  gap: 3,
}

export default function MyReports() {
  const { t } = useT()
  const { user } = useAuth()
  const { reports, loading, error, reload, patch } = useMyReports()

  const [tab, setTab] = useState('ACTIVE')
  const [sort, setSort] = useState('newest')
  const [editing, setEditing] = useState(null)
  const [resolving, setResolving] = useState(null)
  const [resolveBusy, setResolveBusy] = useState(false)
  const [resolveError, setResolveError] = useState('')
  const [toast, setToast] = useState('')

  const active = useMemo(() => reports.filter((r) => r.status === 'ACTIVE'), [reports])
  const resolved = useMemo(() => reports.filter((r) => r.status === 'RESOLVED'), [reports])
  const newMatches = active.reduce((sum, r) => sum + (r.newMatchCount ?? 0), 0)

  const visible = useMemo(() => {
    const list = tab === 'ACTIVE' ? active : resolved
    const dir = sort === 'newest' ? -1 : 1
    return [...list].sort((a, b) => dir * (new Date(a.createdAt) - new Date(b.createdAt)))
  }, [tab, active, resolved, sort])

  const handleSave = async (id, data) => {
    const updated = await api.updateReport(id, data)
    patch(id, updated)
    setEditing(null)
    setToast(t('myReports.updated'))
  }

  const closeResolveDialog = () => {
    setResolving(null)
    setResolveError('')
  }

  const confirmResolve = async () => {
    setResolveBusy(true)
    setResolveError('')
    try {
      await api.resolveReport(resolving.id)
      patch(resolving.id, { status: 'RESOLVED', newMatchCount: 0 })
      setToast(t('myReports.resolved'))
      setResolving(null)
    } catch (err) {
      setResolveError(getErrorMessage(err, t('common.genericError')))
    } finally {
      setResolveBusy(false)
    }
  }

  const resolvingLost = resolving?.type === 'LOST'
  const showEmpty = !loading && !error && visible.length === 0

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1200, mx: 'auto' }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 3 }}>
        <Box>
          <Typography variant="h5" component="h1" fontWeight={700}>{t('myReports.title')}</Typography>
          <Typography color="text.secondary">{t('myReports.subtitle')}</Typography>
        </Box>
        <HeaderToggles />
      </Box>

      <ProfileSummary
        user={user}
        stats={[
          { label: t('myReports.stats.reports'), value: reports.length },
          { label: t('myReports.stats.active'), value: active.length, color: 'success.main' },
          { label: t('myReports.stats.newMatches'), value: newMatches, color: 'ai.main' },
        ]}
      />

      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2, my: 3 }}>
        <Segmented
          label={t('myReports.statusGroup')}
          value={tab}
          onChange={setTab}
          options={[
            { value: 'ACTIVE', label: t('myReports.tabActive', { count: active.length }) },
            { value: 'RESOLVED', label: t('myReports.tabResolved', { count: resolved.length }) },
          ]}
        />
        <Select
          variant="standard"
          disableUnderline
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          inputProps={{ 'aria-label': t('myReports.sortLabel') }}
          renderValue={(v) => t('myReports.sortValue', { value: t(`myReports.${v}`) })}
          sx={{ fontWeight: 600, fontSize: 14, color: 'text.secondary' }}
        >
          <MenuItem value="newest">{t('myReports.newest')}</MenuItem>
          <MenuItem value="oldest">{t('myReports.oldest')}</MenuItem>
        </Select>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} action={<Button color="inherit" size="small" onClick={reload}>{t('common.retry')}</Button>}>
          {t('myReports.loadError')}
        </Alert>
      )}

      {loading && reports.length === 0 && (
        <Box sx={gridSx}>
          {Array.from({ length: 3 }, (_, i) => <Skeleton key={i} variant="rounded" height={420} />)}
        </Box>
      )}

      {showEmpty && (
        <Paper sx={{ p: 4, textAlign: 'center', maxWidth: 480, mx: 'auto' }}>
          <Typography sx={{ fontSize: 40 }}>🐾</Typography>
          <Typography variant="h6" fontWeight={700}>
            {tab === 'ACTIVE' ? t('myReports.emptyActiveTitle') : t('myReports.emptyResolvedTitle')}
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            {tab === 'ACTIVE' ? t('myReports.emptyActiveText') : t('myReports.emptyResolvedText')}
          </Typography>
          {tab === 'ACTIVE' && (
            <Button component={RouterLink} to="/new" variant="contained" startIcon={<AddIcon />}>
              {t('myReports.newReport')}
            </Button>
          )}
        </Paper>
      )}

      {visible.length > 0 && (
        <Box sx={gridSx}>
          {visible.map((r) => (
            <MyReportCard key={r.id} report={r} onEdit={setEditing} onResolve={setResolving} />
          ))}

          {tab === 'ACTIVE' && (
            <Box
              component={RouterLink}
              to="/new"
              sx={{
                minHeight: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                gap: 0.5, p: 3, textAlign: 'center', borderRadius: 4, border: 2, borderStyle: 'dashed',
                borderColor: 'divider', color: 'text.secondary', textDecoration: 'none',
                '&:hover': { borderColor: 'primary.main', color: 'primary.main' },
              }}
            >
              <AddIcon sx={{ fontSize: 36 }} />
              <Typography fontWeight={700}>{t('myReports.newReport')}</Typography>
              <Typography variant="body2">{t('myReports.newReportHint')}</Typography>
            </Box>
          )}
        </Box>
      )}

      {editing && (
        <EditReportDialog key={editing.id} report={editing} onClose={() => setEditing(null)} onSave={handleSave} />
      )}

      <ConfirmDialog
        open={!!resolving}
        title={resolvingLost ? t('myReports.resolve.titleLost') : t('myReports.resolve.titleFound')}
        text={
          resolving
            ? resolvingLost
              ? t('myReports.resolve.textLost', { title: reportTitle(resolving) })
              : t('myReports.resolve.textFound', { title: reportTitle(resolving) })
            : ''
        }
        confirmLabel={resolvingLost ? t('myReports.resolve.confirmLost') : t('myReports.resolve.confirmFound')}
        color="success"
        loading={resolveBusy}
        error={resolveError}
        onConfirm={confirmResolve}
        onCancel={closeResolveDialog}
      />

      <Snackbar
        open={!!toast}
        message={toast}
        autoHideDuration={3000}
        onClose={() => setToast('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  )
}