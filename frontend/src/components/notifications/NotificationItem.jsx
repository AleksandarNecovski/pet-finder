import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import Typography from '@mui/material/Typography'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import { useT } from '../../i18n/languageContext'
import { formatDistance } from '../../utils/distance'
import { timeAgo } from '../../utils/time'

// type: NEW_MATCH (possible match, has score and distance) or MATCH_CONFIRMED (the other side confirmed)
export default function NotificationItem({ notification: n, onOpen }) {
  const { t } = useT()
  const confirmed = n.type === 'MATCH_CONFIRMED'
  const hasScore = typeof n.score === 'number'
  const hasDistance = typeof n.distanceM === 'number'

  const meta = hasDistance && !confirmed
    ? t('notifications.meta', { distance: formatDistance(n.distanceM), time: timeAgo(n.createdAt) })
    : timeAgo(n.createdAt)

  return (
    <ListItem disablePadding sx={{ mb: 0.5 }}>
      <ListItemButton
        onClick={() => onOpen(n)}
        sx={{ borderRadius: 3, gap: 1.5, minHeight: 64, bgcolor: n.isRead ? 'transparent' : 'action.hover' }}
      >
        <Box
          sx={{
            width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            bgcolor: confirmed ? 'rgba(46,125,50,0.12)' : 'rgba(124,92,255,0.12)',
            color: confirmed ? 'success.main' : 'ai.main',
          }}
        >
          {confirmed ? <CheckCircleIcon fontSize="small" /> : <AutoAwesomeIcon fontSize="small" />}
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography fontWeight={n.isRead ? 500 : 700} noWrap>
            {confirmed ? t('notifications.matchConfirmed') : t('notifications.possibleMatch')}
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>{meta}</Typography>
        </Box>

        {hasScore && !confirmed && (
          <Chip
            size="small"
            label={`${Math.round(n.score * 100)}%`}
            sx={{ bgcolor: 'ai.main', color: '#fff', fontWeight: 700 }}
          />
        )}
        {!n.isRead && (
          <Box
            role="img"
            aria-label={t('notifications.unread')}
            sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: 'primary.main', flexShrink: 0 }}
          />
        )}
      </ListItemButton>
    </ListItem>
  )
}
