import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import LogoutIcon from '@mui/icons-material/Logout'
import { useAuth } from '../auth/useAuth'
import { useT } from '../i18n/languageContext'
import NotificationBell from '../components/notifications/NotificationBell'

export default function TopBar() {
  const { t } = useT()
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuth()
  const [anchor, setAnchor] = useState(null)

  const handleLogout = () => {
    setAnchor(null)
    logout()
    navigate('/login')
  }

  const initials = (user?.name ?? '?').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()

  return (
    <Box
      component="header"
      sx={{
        flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        px: 2, minHeight: 56, pt: 'env(safe-area-inset-top)',
        bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider',
      }}
    >
      <Box
        component={RouterLink}
        to="/"
        sx={{ display: 'flex', alignItems: 'center', gap: 1, textDecoration: 'none', color: 'text.primary' }}
      >
        <Typography sx={{ fontSize: 24, lineHeight: 1 }}>🐾</Typography>
        <Typography variant="h6" fontWeight={700}>Шапа</Typography>
      </Box>

      {isAuthenticated ? (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <NotificationBell variant="icon" placement="below" />
          <IconButton onClick={(e) => setAnchor(e.currentTarget)} aria-label={t('topbar.account')} aria-haspopup="menu">
            <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36, fontSize: 14, fontWeight: 700 }}>
              {initials}
            </Avatar>
          </IconButton>
          <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
            <MenuItem disabled sx={{ opacity: '1 !important', fontWeight: 700 }}>{user.name}</MenuItem>
            <MenuItem onClick={handleLogout}>
              <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>
              {t('account.logOut')}
            </MenuItem>
          </Menu>
        </Box>
      ) : (
        <Button component={RouterLink} to="/login" variant="contained">{t('account.logIn')}</Button>
      )}
    </Box>
  )
}