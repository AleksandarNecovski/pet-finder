import { useEffect, useRef } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import Typography from '@mui/material/Typography'
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined'
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined'
import PetAvatar from './PetAvatar'
import StatusChip from './StatusChip'
import { reportTitle, speciesLabel } from '../../utils/reports'
import { formatDistance } from '../../utils/distance'
import { timeAgo } from '../../utils/time'

import { useT } from '../../i18n/languageContext'

function Meta({ icon, children }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary', minWidth: 0 }}>
      {icon}
      <Typography variant="body2" component="span" noWrap>
        {children}
      </Typography>
    </Box>
  )
}

export default function ReportCard({ report, selected, onSelect }) {
  const ref = useRef(null)
  useT() // re-render when the language changes (time ago, species)

  // When the pin is clicked on the map, bring its card into view
  useEffect(() => {
    if (selected) ref.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [selected])

  const place = report.address?.split(',')[0]

  return (
    <Card
      ref={ref}
      variant="outlined"
      sx={{ border: 2, borderColor: selected ? 'primary.main' : 'transparent', transition: 'border-color .15s' }}
    >
      <CardActionArea
        onClick={() => onSelect(report.id)}
        aria-pressed={selected}
        sx={{ display: 'flex', alignItems: 'stretch', gap: 2, p: 1.5 }}
      >
        <PetAvatar report={report} />
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
            <Box sx={{ minWidth: 0 }}>
              <Typography fontWeight={700} noWrap>{reportTitle(report)}</Typography>
              <Typography variant="body2" color="text.secondary" noWrap>
                {report.breed || speciesLabel(report.species)}
              </Typography>
            </Box>
            <StatusChip type={report.type} />
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 1.5 }}>
            <Meta icon={<PlaceOutlinedIcon sx={{ fontSize: 16 }} />}>
              {formatDistance(report.distanceM)}{place && ` · ${place}`}
            </Meta>
            <Meta icon={<ScheduleOutlinedIcon sx={{ fontSize: 16 }} />}>{timeAgo(report.createdAt)}</Meta>
          </Box>
        </Box>
      </CardActionArea>
    </Card>
  )
}