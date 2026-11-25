import { useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import LoginIcon from '@mui/icons-material/Login'
import LogoutIcon from '@mui/icons-material/Logout'
import { useAuth } from '../auth/useAuth'

export default function AccountSection({ compact }) {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (!isAuthenticated) {
    return compact ? (
      <Tooltip title="Log in" placement="right">
        <IconButton aria-label="Log in" onClick={() => navigate('/login')}>
          <LoginIcon />
        </IconButton>
      </Tooltip>
    ) : (
      <Button fullWidth variant="outlined" color="secondary" startIcon={<LoginIcon />} onClick={() => navigate('/login')}>
        Log in
      </Button>
    )
  }

  return compact ? (
    <Tooltip title={`Log out (${user.name})`} placement="right">
      <IconButton aria-label="Log out" onClick={handleLogout}>
        <LogoutIcon />
      </IconButton>
    </Tooltip>
  ) : (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1 }}>
      <Typography noWrap fontWeight={600} sx={{ flex: 1 }}>{user.name}</Typography>
      <Tooltip title="Log out">
        <IconButton aria-label="Log out" onClick={handleLogout}>
          <LogoutIcon />
        </IconButton>
      </Tooltip>
    </Box>
  )
}