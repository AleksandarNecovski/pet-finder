import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Select from '@mui/material/Select'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import ReportCard from './ReportCard'

export default function ReportList({
  reports, loading, error, onRetry, selectedId, onSelect, sort, onSortChange, onResetFilters, columns = 1,
}) {
  const showSkeletons = loading && reports.length === 0
  const showEmpty = !loading && !error && reports.length === 0

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
        <Typography variant="h6" component="h2" fontWeight={700}>Nearby</Typography>
        <Select
          variant="standard"
          disableUnderline
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          inputProps={{ 'aria-label': 'Sort reports' }}
          sx={{ fontWeight: 600, fontSize: 14 }}
        >
          <MenuItem value="nearest">Nearest</MenuItem>
          <MenuItem value="newest">Newest</MenuItem>
        </Select>
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={<Button color="inherit" size="small" onClick={onRetry}>Retry</Button>}
        >
          Could not load reports.
        </Alert>
      )}

      {showEmpty && (
        <Paper variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
          <Typography sx={{ fontSize: 32 }}>🐾</Typography>
          <Typography fontWeight={700}>No reports found</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Try a larger radius or a longer time range.
          </Typography>
          <Button variant="outlined" color="secondary" onClick={onResetFilters}>Reset filters</Button>
        </Paper>
      )}

      <Box
        aria-busy={loading}
        sx={{
          display: 'grid',
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          gap: 1.5,
          opacity: loading && !showSkeletons ? 0.6 : 1,
          transition: 'opacity .2s',
        }}
      >
        {showSkeletons &&
          Array.from({ length: 4 }, (_, i) => <Skeleton key={i} variant="rounded" height={116} />)}
        {reports.map((r) => (
          <ReportCard key={r.id} report={r} selected={r.id === selectedId} onSelect={onSelect} />
        ))}
      </Box>
    </Box>
  )
}