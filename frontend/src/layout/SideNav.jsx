import { NavLink, useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Fab from '@mui/material/Fab'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import AddIcon from '@mui/icons-material/Add'
import { navItems, newReportPath } from './navItems'
import AccountSection from './AccountSection'
import { useT } from '../i18n/languageContext'
import NotificationBell from '../components/notifications/NotificationBell'

export default function SideNav({ compact }) {
  const navigate = useNavigate()
  const { t } = useT()

  return (
    <Box
      component="nav"
      sx={{
        width: compact ? 76 : 248,
        flexShrink: 0,
        bgcolor: 'background.paper',
        borderRight: 1,
        borderColor: 'divider',
        display: 'flex',
        flexDirection: 'column',
        p: compact ? 1.5 : 2,
        gap: 2,
      }}
    >
      {/* Logo */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: compact ? 'center' : 'flex-start',
          gap: 1,
          py: 1,
          px: compact ? 0 : 1,
        }}
      >
        <Typography sx={{ fontSize: 28, lineHeight: 1 }}>🐾</Typography>
        {!compact && (
          <Typography variant="h6" fontWeight={700}>
            Шапа
          </Typography>
        )}
      </Box>

      {/* Links */}
      <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        {navItems.map((item) => (
          <Tooltip key={item.to} title={compact ? t(item.labelKey) : ''} placement="right">
            <ListItemButton
              component={NavLink}
              to={item.to}
              sx={{
                borderRadius: 3,
                minHeight: 48,
                justifyContent: compact ? 'center' : 'flex-start',
                color: 'text.secondary',
                '&.active': {
                  bgcolor: 'rgba(242,107,58,0.12)',
                  color: 'primary.main',
                  '& .MuiListItemIcon-root': { color: 'primary.main' },
                },
              }}
            >
              <ListItemIcon
                sx={{ minWidth: 0, mr: compact ? 0 : 1.5, color: 'inherit', justifyContent: 'center' }}
              >
                {item.icon}
              </ListItemIcon>
              {!compact && (
                <ListItemText primary={t(item.labelKey)} slotProps={{ primary: { fontWeight: 600 } }} />
              )}
            </ListItemButton>
          </Tooltip>
        ))}
      </List>

      {/* New report and account (theme/language are at the top right of each page) */}
      <Box sx={{ mt: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
        {compact ? (
          <Tooltip title={t('nav.newReport')} placement="right">
            <Fab color="primary" aria-label={t('nav.newReport')} onClick={() => navigate(newReportPath)}>
              <AddIcon />
            </Fab>
          </Tooltip>
        ) : (
          <Button
            fullWidth
            variant="contained"
            size="large"
            startIcon={<AddIcon />}
            onClick={() => navigate(newReportPath)}
          >
            {t('nav.newReport')}
          </Button>
        )}
        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
          <NotificationBell variant={compact ? 'icon' : 'row'} placement="side" />
        </Box>
        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
          <AccountSection compact={compact} />
        </Box>
      </Box>
    </Box>
  )
}
