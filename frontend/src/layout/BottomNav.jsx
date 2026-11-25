import { NavLink, useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Fab from '@mui/material/Fab'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import AddIcon from '@mui/icons-material/Add'
import { navItems, newReportPath } from './navItems'

function Tab({ item }) {
  return (
    <ButtonBase
      component={NavLink}
      to={item.to}
      sx={{
        flex: 1,
        height: 64,
        flexDirection: 'column',
        gap: 0.25,
        color: 'text.secondary',
        '&.active': { color: 'primary.main' },
      }}
    >
      {item.icon}
      <Typography variant="caption" fontWeight={600}>
        {item.label}
      </Typography>
    </ButtonBase>
  )
}

export default function BottomNav() {
  const navigate = useNavigate()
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
        zIndex: (t) => t.zIndex.appBar,
        pb: 'env(safe-area-inset-bottom)',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <Tab item={first} />
        <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
          <Fab
            color="primary"
            aria-label="New report"
            onClick={() => navigate(newReportPath)}
            sx={{ mt: -3, width: 56, height: 56 }}
          >
            <AddIcon />
          </Fab>
        </Box>
        <Tab item={second} />
      </Box>
    </Paper>
  )
}