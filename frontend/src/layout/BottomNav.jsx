import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Divider from '@mui/material/Divider'
import Fab from '@mui/material/Fab'
import ListItemIcon from '@mui/material/ListItemIcon'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import AddIcon from '@mui/icons-material/Add'
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined'
import LoginIcon from '@mui/icons-material/Login'
import LogoutIcon from '@mui/icons-material/Logout'
import MoreHorizIcon from '@mui/icons-material/MoreHoriz'
import TranslateIcon from '@mui/icons-material/Translate'
import { navItems, newReportPath } from './navItems'
import { useAuth } from '../auth/useAuth'
import { useColorMode } from '../theme/colorModeContext'
import { useT } from '../i18n/languageContext'

const tabSx = {
  flex: 1,
  height: 64,
  flexDirection: 'column',
  gap: 0.25,
  color: 'text.secondary',
  '&.active': { color: 'primary.main' },
}

function Tab({ item }) {
  const { t } = useT()
  return (
    <ButtonBase component={NavLink} to={item.to} sx={tabSx}>
      {item.icon}
      <Typography variant="caption" fontWeight={600}>
        {t(item.labelKey)}
      </Typography>
    </ButtonBase>
  )
}

// Mobile has no sidebar, so theme, language and log in/out live in a "More" menu
function MoreTab() {
  const [anchor, setAnchor] = useState(null)
  const navigate = useNavigate()
  const { t, lang, setLang } = useT()
  const { mode, toggleMode } = useColorMode()
  const { isAuthenticated, user, logout } = useAuth()
  const close = () => setAnchor(null)

  return (
    <>
      <ButtonBase
        onClick={(e) => setAnchor(e.currentTarget)}
        aria-haspopup="menu"
        aria-expanded={!!anchor}
        sx={tabSx}
      >
        <MoreHorizIcon />
        <Typography variant="caption" fontWeight={600}>{t('nav.more')}</Typography>
      </ButtonBase>
      <Menu
        anchorEl={anchor}
        open={!!anchor}
        onClose={close}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <MenuItem onClick={toggleMode}>
          <ListItemIcon>{mode === 'dark' ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}</ListItemIcon>
          {mode === 'dark' ? t('prefs.lightMode') : t('prefs.darkMode')}
        </MenuItem>
        <MenuItem onClick={() => setLang(lang === 'mk' ? 'en' : 'mk')}>
          <ListItemIcon><TranslateIcon /></ListItemIcon>
          {t('prefs.switchLanguage')}
        </MenuItem>
        <Divider />
        {isAuthenticated ? (
          <MenuItem
            onClick={() => {
              close()
              logout()
              navigate('/login')
            }}
          >
            <ListItemIcon><LogoutIcon /></ListItemIcon>
            {t('common.logOutAs', { name: user.name })}
          </MenuItem>
        ) : (
          <MenuItem
            onClick={() => {
              close()
              navigate('/login')
            }}
          >
            <ListItemIcon><LoginIcon /></ListItemIcon>
            {t('common.logIn')}
          </MenuItem>
        )}
      </Menu>
    </>
  )
}

export default function BottomNav() {
  const navigate = useNavigate()
  const { t } = useT()
  const [first, second] = navItems

  return (
    <Paper
      component="nav"
      elevation={8}
      square
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: (theme) => theme.zIndex.appBar,
        pb: 'env(safe-area-inset-bottom)',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <Tab item={first} />
        <Tab item={second} />
        <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
          <Fab
            color="primary"
            aria-label={t('nav.newReport')}
            onClick={() => navigate(newReportPath)}
            sx={{ mt: -3, width: 56, height: 56 }}
          >
            <AddIcon />
          </Fab>
        </Box>
        <MoreTab />
      </Box>
    </Paper>
  )
}
