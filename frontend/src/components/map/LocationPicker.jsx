import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import MyLocationIcon from '@mui/icons-material/MyLocation'
import { getReportIcon } from './reportIcon'
import { useGeolocation } from '../../hooks/useGeolocation'
import { SKOPJE } from '../../utils/constants'

import { useT } from '../../i18n/languageContext'

function ClickHandler({ onPick }) {
  useMapEvents({ click: (e) => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }) })
  return null
}

// Moves the map when "Use my location" succeeds
function FlyTo({ target }) {
  const map = useMap()
  useEffect(() => {
    if (target) map.flyTo([target.lat, target.lng], Math.max(map.getZoom(), 16), { duration: 0.6 })
  }, [map, target])
  return null
}

// onChange receives a partial update: { lat, lng } or { address }
export default function LocationPicker({ type, lat, lng, address, onChange }) {
  const geo = useGeolocation()
  const { t } = useT()
  const [focus, setFocus] = useState(null)
  const hasPin = lat != null && lng != null

  const markerHandlers = useMemo(
    () => ({
      dragend: (e) => {
        const p = e.target.getLatLng()
        onChange({ lat: p.lat, lng: p.lng })
      },
    }),
    [onChange],
  )

  const handleLocate = async () => {
    const position = await geo.locate()
    if (position) {
      onChange(position)
      setFocus(position)
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, flexWrap: 'wrap' }}>
        <Typography color="text.secondary">
          {hasPin ? t('location.dragPin') : t('location.tapMap')}
        </Typography>
        <Button
          variant="outlined"
          color="secondary"
          onClick={handleLocate}
          disabled={geo.loading}
          startIcon={geo.loading ? <CircularProgress size={18} /> : <MyLocationIcon />}
        >
          {t('location.useMyLocation')}
        </Button>
      </Box>

      {geo.error && <Alert severity="warning" onClose={geo.clearError}>{geo.error}</Alert>}

      <Box
        sx={{
          height: { xs: 340, md: 440 }, borderRadius: 3, overflow: 'hidden',
          isolation: 'isolate', border: 1, borderColor: 'divider',
        }}
      >
        <MapContainer
          center={hasPin ? [lat, lng] : [SKOPJE.lat, SKOPJE.lng]}
          zoom={hasPin ? 16 : 13}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onPick={onChange} />
          <FlyTo target={focus} />
          {hasPin && (
            <Marker position={[lat, lng]} icon={getReportIcon(type, true)} draggable eventHandlers={markerHandlers} />
          )}
        </MapContainer>
      </Box>

      <TextField
        label={t('location.address')}
        placeholder={t('location.addressPlaceholder')}
        value={address}
        onChange={(e) => onChange({ address: e.target.value })}
        fullWidth
        slotProps={{ htmlInput: { maxLength: 120 } }}
      />
    </Box>
  )
}