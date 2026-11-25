import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Chip from '@mui/material/Chip'
import InputAdornment from '@mui/material/InputAdornment'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import Typography from '@mui/material/Typography'
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined'
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined'

const TYPE_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'LOST', label: 'Lost', dot: 'lost.main' },
  { value: 'FOUND', label: 'Found', dot: 'found.main' },
]
const SPECIES_OPTIONS = [
  { value: 'DOG', label: 'Dog' },
  { value: 'CAT', label: 'Cat' },
  { value: 'OTHER', label: 'Other' },
]
const RADIUS_OPTIONS = [1, 2, 5, 10, 20]
const DAYS_OPTIONS = [
  { value: 3, label: 'Last 3 days' },
  { value: 7, label: 'Last 7 days' },
  { value: 30, label: 'Last 30 days' },
  { value: 0, label: 'Any time' },
]

const controlHeight = { xs: 44, md: 40 } // 44 px touch targets on mobile

const selectSx = {
  height: controlHeight,
  borderRadius: 99,
  bgcolor: 'background.paper',
  fontWeight: 600,
  fontSize: 14,
}

export default function ReportFilters({ filters, onChange, resultCount }) {
  return (
    <Box
      role="group"
      aria-label="Filters"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        flexShrink: 0,
        flexWrap: { xs: 'nowrap', md: 'wrap' },
        overflowX: { xs: 'auto', md: 'visible' }, // scrolls sideways on small screens
        px: { xs: 2, sm: 0 },
        '& > *': { flexShrink: 0 },
      }}
    >
      {/* Lost / Found / All */}
      <Box
        role="group"
        aria-label="Report type"
        sx={{
          display: 'inline-flex', gap: 0.5, p: 0.5, borderRadius: 99,
          bgcolor: 'background.paper', border: 1, borderColor: 'divider',
        }}
      >
        {TYPE_OPTIONS.map((opt) => {
          const selected = filters.type === opt.value
          return (
            <ButtonBase
              key={opt.label}
              onClick={() => onChange({ type: opt.value })}
              aria-pressed={selected}
              sx={{
                typography: 'body2', fontWeight: 600,
                display: 'flex', alignItems: 'center', gap: 1,
                px: 2, minHeight: { xs: 44, md: 36 }, borderRadius: 99,
                bgcolor: selected ? 'secondary.main' : 'transparent',
                color: selected ? '#fff' : 'text.primary',
              }}
            >
              {opt.dot && <Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: opt.dot }} />}
              {opt.label}
            </ButtonBase>
          )
        })}
      </Box>

      {/* Species (click again to clear) */}
      {SPECIES_OPTIONS.map(({ value, label }) => {
        const selected = filters.species === value
        return (
          <Chip
            key={value}
            label={label}
            clickable
            variant="outlined"
            aria-pressed={selected}
            onClick={() => onChange({ species: selected ? '' : value })}
            sx={{
              height: controlHeight, borderRadius: 99, fontWeight: 600, fontSize: 14, px: 0.5,
              bgcolor: selected ? 'rgba(242,107,58,0.12)' : 'background.paper',
              borderColor: selected ? 'primary.main' : 'divider',
              color: selected ? 'primary.main' : 'text.primary',
            }}
          />
        )
      })}

      <Select
        size="small"
        value={filters.radiusKm}
        onChange={(e) => onChange({ radiusKm: e.target.value })}
        inputProps={{ 'aria-label': 'Search radius' }}
        renderValue={(v) => `Radius: ${v} km`}
        startAdornment={<InputAdornment position="start"><PlaceOutlinedIcon fontSize="small" /></InputAdornment>}
        sx={selectSx}
      >
        {RADIUS_OPTIONS.map((km) => (
          <MenuItem key={km} value={km}>{km} km</MenuItem>
        ))}
      </Select>

      <Select
        size="small"
        value={filters.days}
        onChange={(e) => onChange({ days: e.target.value })}
        inputProps={{ 'aria-label': 'Time range' }}
        renderValue={(v) => DAYS_OPTIONS.find((o) => o.value === v)?.label}
        startAdornment={<InputAdornment position="start"><CalendarTodayOutlinedIcon fontSize="small" /></InputAdornment>}
        sx={selectSx}
      >
        {DAYS_OPTIONS.map((o) => (
          <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
        ))}
      </Select>

      <Typography
        aria-live="polite"
        color="text.secondary"
        fontWeight={600}
        sx={{ ml: 'auto', display: { xs: 'none', md: 'block' }, whiteSpace: 'nowrap' }}
      >
        {resultCount} {resultCount === 1 ? 'result' : 'results'}
      </Typography>
    </Box>
  )
}