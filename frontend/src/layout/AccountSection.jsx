import { useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import LoginIcon from '@mui/icons-material/Login'
import LogoutIcon from '@mui/icons-material/Logout'
import { useAuth } from '../auth/useAuth'
import { useT } from '../i18n/languageContext'

export default function AccountSection({ compact }) {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const { t } = useT()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (!isAuthenticated) {
    return compact ? (
      <Tooltip title={t('common.logIn')} placement="right">
        <IconButton aria-label={t('common.logIn')} onClick={() => navigate('/login')}>
          <LoginIcon />
        </IconButton>
      </Tooltip>
    ) : (
      <Button fullWidth variant="outlined" color="secondary" startIcon={<LoginIcon />} onClick={() => navigate('/login')}>
        {t('common.logIn')}
      </Button>
    )
  }

  return compact ? (
    <Tooltip title={t('common.logOutAs', { name: user.name })} placement="right">
      <IconButton aria-label={t('common.logOut')} onClick={handleLogout}>
        <LogoutIcon />
      </IconButton>
    </Tooltip>
  ) : (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1, width: '100%' }}>
      <Typography noWrap fontWeight={600} sx={{ flex: 1 }}>{user.name}</Typography>
      <Tooltip title={t('common.logOut')}>
        <IconButton aria-label={t('common.logOut')} onClick={handleLogout}>
          <LogoutIcon />
        </IconButton>
      </Tooltip>
    </Box>
  )
}
