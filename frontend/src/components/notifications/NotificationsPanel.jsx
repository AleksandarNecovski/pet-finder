import { useNavigate } from 'react-router-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import List from '@mui/material/List'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import { useNotifications } from '../../hooks/useNotifications'
import { useT } from '../../i18n/languageContext'
import NotificationItem from './NotificationItem'

export default function NotificationsPanel({ onClose }) {
  const { t } = useT()
  const navigate = useNavigate()
  const { notifications, unreadCount, loading, error, refresh, markRead, markAllRead } = useNotifications()

  const open = (n) => {
    if (!n.isRead) markRead(n.id)
    onClose()
    navigate(`/reports/${n.reportId}`) // the details page shows the matches to the owner
  }

  let body
  if (loading) {
    body = (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {[0, 1, 2].map((i) => <Skeleton key={i} variant="rounded" height={64} />)}
      </Box>
    )
  } else if (error && notifications.length === 0) {
    body = (
      <Alert severity="error" action={<Button color="inherit" size="small" onClick={refresh}>{t('notifications.retry')}</Button>}>
        {t('notifications.error')}
      </Alert>
    )
  } else if (notifications.length === 0) {
    body = (
      <Box sx={{ textAlign: 'center', py: 3 }}>
        <Typography sx={{ fontSize: 32 }}>🔔</Typography>
        <Typography fontWeight={700}>{t('notifications.empty')}</Typography>
        <Typography variant="body2" color="text.secondary">{t('notifications.emptyText')}</Typography>
      </Box>
    )
  } else {
    body = (
      <List disablePadding>
        {notifications.map((n) => (
          <NotificationItem key={n.id} notification={n} onOpen={open} />
        ))}
      </List>
    )
  }

  return (
    <Box sx={{ width: { xs: 'min(380px, calc(100vw - 32px))', sm: 400 }, p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1.5 }}>
        <Typography variant="h6" component="h2" fontWeight={700}>{t('notifications.title')}</Typography>
        {unreadCount > 0 && (
          <Button size="small" onClick={markAllRead}>{t('notifications.markAll')}</Button>
        )}
      </Box>
      <Box sx={{ maxHeight: 'min(60vh, 480px)', overflowY: 'auto' }}>{body}</Box>
    </Box>
  )
}