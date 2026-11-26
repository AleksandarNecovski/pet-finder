import { useEffect, useState } from 'react'
import { AttributionControl, Circle, CircleMarker, MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import L from 'leaflet'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import AddIcon from '@mui/icons-material/Add'
import RemoveIcon from '@mui/icons-material/Remove'
import MyLocationIcon from '@mui/icons-material/MyLocation'
import SearchIcon from '@mui/icons-material/Search'
import ReportPopup from './ReportPopup'
import { getReportIcon, PIN_HEIGHT } from './reportIcon'
import { haversineMeters } from '../../utils/distance'

import { useT } from '../../i18n/languageContext'

function LegendItem({ color, label }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box component="span" sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: color }} />
      <Typography variant="body2" component="span" fontWeight={600}>{label}</Typography>
    </Box>
  )
}

export default function ReportMap({
  reports, center, radiusKm, userPosition, selectedId,
  onSelect, onSearchArea, onLocate, locating = false, onViewDetails, compact = false,
}) {
  const [map, setMap] = useState(null)
  const { t } = useT()
  const [mapCenter, setMapCenter] = useState(center) // where the user has dragged the map to

  const selected = reports.find((r) => r.id === selectedId) ?? null
  const selectedLat = selected?.lat
  const selectedLng = selected?.lng
  const moved = haversineMeters(center, mapCenter) > 500 // show "Search this area"
  const lostCount = reports.filter((r) => r.type === 'LOST').length
  const foundCount = reports.filter((r) => r.type === 'FOUND').length

  // Keep Leaflet correctly sized when the layout changes
  useEffect(() => {
    if (!map) return undefined
    const observer = new ResizeObserver(() => map.invalidateSize())
    observer.observe(map.getContainer())
    return () => observer.disconnect()
  }, [map])

  // Remember where the map is, after every drag/zoom
  useEffect(() => {
    if (!map) return undefined
    const onMoveEnd = () => {
      const c = map.getCenter()
      setMapCenter({ lat: c.lat, lng: c.lng })
    }
    map.on('moveend', onMoveEnd)
    return () => {
      map.off('moveend', onMoveEnd)
    }
  }, [map])

  // Fit the map to the search circle when the center or radius changes
  useEffect(() => {
    if (!map) return
    map.fitBounds(L.latLng(center.lat, center.lng).toBounds(radiusKm * 2000), { padding: [24, 24] })
  }, [map, center, radiusKm])

  // Fly to the selected report, but only if it's not already comfortably visible
  useEffect(() => {
    if (!map || selectedLat == null) return
    const target = L.latLng(selectedLat, selectedLng)
    if (map.getBounds().pad(-0.25).contains(target)) return
    map.flyTo(target, Math.max(map.getZoom(), 14), { duration: 0.6 })
  }, [map, selectedLat, selectedLng])

  // Clicking empty map deselects
  useEffect(() => {
    if (!map) return undefined
    const handleClick = () => onSelect(null)
    map.on('click', handleClick)
    return () => {
      map.off('click', handleClick)
    }
  }, [map, onSelect])

  return (
    <Box
      sx={{
        position: 'relative',
        height: '100%',
        minHeight: 280,
        overflow: 'hidden',
        isolation: 'isolate', // keeps Leaflet's high z-indexes from covering the rest of the UI
        borderRadius: compact ? 0 : 2,
      }}
    >
      <MapContainer
        ref={setMap}
        center={[center.lat, center.lng]}
        zoom={13}
        zoomControl={false}
        attributionControl={false}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {/* On mobile the bottom sheet would cover the bottom, so the credit moves to the top */}
        <AttributionControl position={compact ? 'topleft' : 'bottomright'} />

        <Circle
          center={[center.lat, center.lng]}
          radius={radiusKm * 1000}
          interactive={false}
          pathOptions={{ color: '#F26B3A', weight: 1.5, dashArray: '6 6', fillColor: '#F26B3A', fillOpacity: 0.06 }}
        />

        {userPosition && (
          <CircleMarker
            center={[userPosition.lat, userPosition.lng]}
            radius={8}
            interactive={false}
            pathOptions={{ color: '#fff', weight: 3, fillColor: '#2F80ED', fillOpacity: 1 }}
          />
        )}

        {reports.map((r) => (
          <Marker
            key={r.id}
            position={[r.lat, r.lng]}
            icon={getReportIcon(r.type, r.id === selectedId)}
            zIndexOffset={r.id === selectedId ? 1000 : 0}
            title={t('type.markerTitle', { type: t(`type.${r.type}`), species: t(`species.${r.species}`).toLowerCase() })}
            eventHandlers={{ click: () => onSelect(r.id) }}
          />
        ))}

        {selected && (
          <Popup
            key={selected.id}
            position={[selected.lat, selected.lng]}
            offset={[0, -PIN_HEIGHT.selected]}
            className="report-popup"
            minWidth={288}
            maxWidth={288}
            closeButton={false}
            closeOnClick={false}
            closeOnEscapeKey={false}
          >
            <ReportPopup report={selected} onClose={() => onSelect(null)} onViewDetails={onViewDetails} />
          </Popup>
        )}
      </MapContainer>

      {/* Overlays: siblings of the map, so they don't interfere with dragging */}
      {moved && (
        <Button
          variant="contained"
          color="inherit"
          startIcon={<SearchIcon />}
          onClick={() => onSearchArea(mapCenter)}
          sx={{
            position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)', zIndex: 1000,
            bgcolor: 'background.paper', color: 'text.primary', borderRadius: 99, px: 2.5,
            boxShadow: 3, whiteSpace: 'nowrap', '&:hover': { bgcolor: 'background.paper' },
          }}
        >
          {t('map.searchArea')}
        </Button>
      )}

      <Box sx={{ position: 'absolute', top: 16, right: 16, zIndex: 1000, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Paper sx={{ display: { xs: 'none', sm: 'flex' }, flexDirection: 'column' }}>
          <IconButton aria-label={t('map.zoomIn')} onClick={() => map?.zoomIn()}><AddIcon /></IconButton>
          <Divider />
          <IconButton aria-label={t('map.zoomOut')} onClick={() => map?.zoomOut()}><RemoveIcon /></IconButton>
        </Paper>
        <Paper sx={{ borderRadius: '50%' }}>
          <IconButton aria-label={t('map.myLocation')} onClick={onLocate} disabled={locating}>
            {locating ? <CircularProgress size={20} /> : <MyLocationIcon />}
          </IconButton>
        </Paper>
      </Box>

      {!compact && (
        <Paper
          sx={{
            position: 'absolute', left: 16, bottom: 16, zIndex: 1000,
            display: 'flex', gap: 2, px: 2, py: 1, borderRadius: 99,
          }}
        >
          <LegendItem color="lost.main" label={t('map.legendLost', { count: lostCount })} />
          <LegendItem color="found.main" label={t('map.legendFound', { count: foundCount })} />
        </Paper>
      )}
    </Box>
  )
}