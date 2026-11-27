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
import { reportTitle } from '../utils/reports'
import { getErrorMessage } from '../utils/validation'

const gridSx = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
  gap: 3,
}

export default function MyReports() {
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
    setToast('Report updated')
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
      setToast('Report marked as resolved')
      setResolving(null)
    } catch (err) {
      setResolveError(getErrorMessage(err, 'Something went wrong. Please try again.'))
    } finally {
      setResolveBusy(false)
    }
  }

  const resolvingLost = resolving?.type === 'LOST'
  const showEmpty = !loading && !error && visible.length === 0

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1200, mx: 'auto' }}>
      <Typography variant="h5" component="h1" fontWeight={700}>My reports</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Manage your reports and matches</Typography>

      <ProfileSummary
        user={user}
        stats={[
          { label: 'Reports', value: reports.length },
          { label: 'Active', value: active.length, color: 'success.main' },
          { label: 'New matches', value: newMatches, color: 'ai.main' },
        ]}
      />

      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2, my: 3 }}>
        <Segmented
          label="Report status"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'ACTIVE', label: `Active · ${active.length}` },
            { value: 'RESOLVED', label: `Resolved · ${resolved.length}` },
          ]}
        />
        <Select
          variant="standard"
          disableUnderline
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          inputProps={{ 'aria-label': 'Sort reports' }}
          renderValue={(v) => `Sort: ${v === 'newest' ? 'Newest' : 'Oldest'}`}
          sx={{ fontWeight: 600, fontSize: 14, color: 'text.secondary' }}
        >
          <MenuItem value="newest">Newest</MenuItem>
          <MenuItem value="oldest">Oldest</MenuItem>
        </Select>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} action={<Button color="inherit" size="small" onClick={reload}>Retry</Button>}>
          Could not load your reports.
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
            {tab === 'ACTIVE' ? 'No active reports' : 'Nothing here yet'}
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            {tab === 'ACTIVE'
              ? 'Lost or found a pet? Create a report and we’ll look for matches.'
              : 'Reports you mark as resolved will appear here.'}
          </Typography>
          {tab === 'ACTIVE' && (
            <Button component={RouterLink} to="/new" variant="contained" startIcon={<AddIcon />}>
              New report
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
              <Typography fontWeight={700}>New report</Typography>
              <Typography variant="body2">Lost or found a pet?</Typography>
            </Box>
          )}
        </Box>
      )}

      {editing && (
        <EditReportDialog key={editing.id} report={editing} onClose={() => setEditing(null)} onSave={handleSave} />
      )}

      <ConfirmDialog
        open={!!resolving}
        title={resolvingLost ? 'Mark as found?' : 'Mark as returned?'}
        text={
          resolving
            ? resolvingLost
              ? `Great news! “${reportTitle(resolving)}” will be moved to Resolved and removed from the map. This can’t be undone.`
              : `The report for “${reportTitle(resolving)}” will be moved to Resolved and removed from the map. This can’t be undone.`
            : ''
        }
        confirmLabel={resolvingLost ? 'Yes, it was found' : 'Yes, it was returned'}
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