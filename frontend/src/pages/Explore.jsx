import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Snackbar from '@mui/material/Snackbar'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import ClearIcon from '@mui/icons-material/Clear'
import SearchIcon from '@mui/icons-material/Search'
import BottomSheet from '../components/common/BottomSheet'
import ReportMap from '../components/map/ReportMap'
import ReportFilters from '../components/report/ReportFilters'
import ReportList from '../components/report/ReportList'
import { useGeolocation } from '../hooks/useGeolocation'
import { useReports } from '../hooks/useReports'
import { SKOPJE } from '../utils/constants'
import { prepareReports } from '../utils/reports'

const DEFAULT_FILTERS = { type: '', species: '', radiusKm: 5, days: 7 }


export default function Explore() {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'), { noSsr: true }) // < 600
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'), { noSsr: true })  // >= 1200
  const navigate = useNavigate()
  const searchRef = useRef(null)
  const geo = useGeolocation()

  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('nearest')
  const [center, setCenter] = useState(SKOPJE) // the point the search is made around
  const [selectedId, setSelectedId] = useState(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  const { reports: fetched, loading, error, reload } = useReports({
  lat: center.lat,
  lng: center.lng,
  radiusKm: filters.radiusKm,
  type: filters.type,
  species: filters.species,
})

  const reports = useMemo(
  () => prepareReports(fetched, { origin: center, days: filters.days, query, sort }),
  [fetched, center, filters.days, query, sort],
)

  // Ctrl+K / Cmd+K focuses the search field
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const updateFilters = (patch) => setFilters((prev) => ({ ...prev, ...patch }))
  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS)
    setQuery('')
  }
  const handleCardSelect = (id) => {
    setSelectedId(id)
    setSheetOpen(false) // on mobile, show the map
  }
  const handleLocate = async () => {
    const position = await geo.locate()
    if (position) setCenter(position)
  }

  const search = (
    <TextField
      inputRef={searchRef}
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      placeholder="Search by breed, color or location…"
      size="small"
      fullWidth
      slotProps={{
        htmlInput: { 'aria-label': 'Search reports' },
        input: {
          startAdornment: (
            <InputAdornment position="start"><SearchIcon /></InputAdornment>
          ),
          endAdornment: query ? (
            <InputAdornment position="end">
              <IconButton aria-label="Clear search" edge="end" onClick={() => setQuery('')}>
                <ClearIcon />
              </IconButton>
            </InputAdornment>
          ) : isMobile ? undefined : (
            <InputAdornment position="end"><Chip label="Ctrl K" size="small" /></InputAdornment>
          ),
        },
      }}
      sx={{
        maxWidth: { md: 560 },
        '& .MuiOutlinedInput-root': { borderRadius: 99, bgcolor: 'background.paper', minHeight: 48 },
      }}
    />
  )

  const header = (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexShrink: 0, px: { xs: 2, sm: 0 }, pt: { xs: 1.5, sm: 0 } }}>
      {!isMobile && (
        <Box sx={{ flexShrink: 0 }}>
          <Typography variant="h5" component="h1" fontWeight={700}>Explore</Typography>
          <Typography variant="body2" color="text.secondary">
            Within {filters.radiusKm} km · {reports.length} active {reports.length === 1 ? 'report' : 'reports'}
          </Typography>
        </Box>
      )}
      {search}
      {/* Step 9: the notification bell goes here */}
    </Box>
  )

  const filtersBar = <ReportFilters filters={filters} onChange={updateFilters} resultCount={reports.length} />

  const renderList = (columns) => (
    <ReportList
      reports={reports}
      loading={loading}
      error={error}
      onRetry={reload}
      selectedId={selectedId}
      onSelect={handleCardSelect}
      sort={sort}
      onSortChange={setSort}
      onResetFilters={resetFilters}
      columns={columns}
    />
  )

  const map = (
    <ReportMap
      reports={reports}
      center={center}
      radiusKm={filters.radiusKm}
      userPosition={geo.position}
      selectedId={selectedId}
      onSelect={setSelectedId}
      onSearchArea={setCenter}
      onLocate={handleLocate}
      locating={geo.loading}
      onViewDetails={(id) => navigate(`/reports/${id}`)}
      compact={isMobile}
    />
  )

  const pageSx = {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    p: { xs: 0, sm: 2, md: 3 },
  }

  let layout
  if (isDesktop) {
    // List on the left, map on the right
    layout = (
      <Box sx={pageSx}>
        {header}
        {filtersBar}
        <Box sx={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: 'minmax(340px, 420px) minmax(0, 1fr)', gap: 3 }}>
          <Box sx={{ overflowY: 'auto', pr: 0.5 }}>{renderList(1)}</Box>
          {map}
        </Box>
      </Box>
    )
  } else if (isMobile) {
    // Full-height map, the list slides up from the bottom
    layout = (
      <Box sx={{ ...pageSx, gap: 1 }}>
        {header}
        {filtersBar}
        <Box sx={{ position: 'relative', flex: 1, minHeight: 0 }}>
          {map}
          <BottomSheet
            open={sheetOpen}
            onToggle={() => setSheetOpen((o) => !o)}
            title={`${reports.length} ${reports.length === 1 ? 'report' : 'reports'} nearby`}
          >
            {renderList(1)}
          </BottomSheet>
        </Box>
      </Box>
    )
  } else {
    // Tablet: map on top, cards in 2 columns
    layout = (
      <Box sx={pageSx}>
        {header}
        {filtersBar}
        <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box sx={{ height: 360, flexShrink: 0 }}>{map}</Box>
          {renderList(2)}
        </Box>
      </Box>
    )
  }

  return (
    <>
      {layout}
      <Snackbar
        open={!!geo.error}
        message={geo.error}
        autoHideDuration={6000}
        onClose={geo.clearError}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      />
    </>
  )
}