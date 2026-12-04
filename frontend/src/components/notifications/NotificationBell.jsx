import { useState } from 'react'
import Badge from '@mui/material/Badge'
import IconButton from '@mui/material/IconButton'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Popover from '@mui/material/Popover'
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone'
import { useAuth } from '../../auth/useAuth'
import { useNotifications } from '../../hooks/useNotifications'
import { useT } from '../../i18n/languageContext'
import NotificationsPanel from './NotificationsPanel'

// variant: 'icon' (round button) or 'row' (full-width sidebar item)
// placement: 'side' (opens beside the sidebar) or 'below' (opens under the top bar)
export default function NotificationBell({ variant = 'icon', placement = 'below' }) {
  const { t } = useT()
  const { isAuthenticated } = useAuth()
  const { unreadCount, refresh } = useNotifications()
  const [anchor, setAnchor] = useState(null)

  if (!isAuthenticated) return null

  const label = t('notifications.bellLabel', { count: unreadCount })
  const openPanel = (e) => {
    setAnchor(e.currentTarget)
    refresh() // fresh data when the panel opens
  }
  const icon = (
    <Badge color="primary" badgeContent={unreadCount} max={9}>
      <NotificationsNoneIcon />
    </Badge>
  )

  const side = placement === 'side'

  return (
    <>
      {variant === 'row' ? (
        <ListItemButton
          onClick={openPanel}
          aria-label={label}
          aria-haspopup="dialog"
          sx={{ borderRadius: 3, minHeight: 48, width: '100%', color: 'text.secondary' }}
        >
          <ListItemIcon sx={{ minWidth: 0, mr: 1.5, color: 'inherit' }}>{icon}</ListItemIcon>
          <ListItemText primary={t('notifications.title')} slotProps={{ primary: { fontWeight: 600 } }} />
        </ListItemButton>
      ) : (
        <IconButton
          onClick={openPanel}
          aria-label={label}
          aria-haspopup="dialog"
          sx={{ bgcolor: 'background.paper', border: 1, borderColor: 'divider' }}
        >
          {icon}
        </IconButton>
      )}

      <Popover
        open={!!anchor}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={side ? { vertical: 'bottom', horizontal: 'right' } : { vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={side ? { vertical: 'bottom', horizontal: 'left' } : { vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { borderRadius: 4, mt: side ? 0 : 1, ml: side ? 1 : 0 } } }}
      >
        <NotificationsPanel onClose={() => setAnchor(null)} />
      </Popover>
    </>
  )
}