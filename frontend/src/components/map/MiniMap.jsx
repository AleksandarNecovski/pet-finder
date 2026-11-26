import { MapContainer, Marker, TileLayer } from 'react-leaflet'
import Chip from '@mui/material/Chip'
import Paper from '@mui/material/Paper'
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined'
import { getReportIcon } from './reportIcon'

// Render with key={report.id}: Leaflet reads its center only once
export default function MiniMap({ report }) {
  return (
    <Paper sx={{ position: 'relative', height: 220, overflow: 'hidden', isolation: 'isolate' }}>
      <MapContainer
        center={[report.lat, report.lng]}
        zoom={15}
        zoomControl={false}
        dragging={false}
        scrollWheelZoom={false}
        doubleClickZoom={false}
        touchZoom={false}
        boxZoom={false}
        keyboard={false}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[report.lat, report.lng]} icon={getReportIcon(report.type, true)} interactive={false} />
      </MapContainer>
      {report.address && (
        <Chip
          icon={<PlaceOutlinedIcon />}
          label={report.address}
          sx={{
            position: 'absolute', top: 12, left: 12, zIndex: 1000, maxWidth: 'calc(100% - 24px)',
            bgcolor: 'background.paper', fontWeight: 600, '& .MuiChip-icon': { color: 'primary.main' },
          }}
        />
      )}
    </Paper>
  )
}