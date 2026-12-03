import { Outlet } from 'react-router-dom'
import Box from '@mui/material/Box'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import SideNav from './SideNav'
import BottomNav from './BottomNav'
import TopBar from './TopBar'

export default function Layout() {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm')) // < 600
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'))  // >= 1200

 return (
  <Box sx={{ display: 'flex', height: '100%' }}>
    {!isMobile && <SideNav compact={!isDesktop} />}

    <Box component="main" sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {isMobile && <TopBar />}
      <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto', pb: isMobile ? '72px' : 0 }}>
        <Outlet />
      </Box>
    </Box>

    {isMobile && <BottomNav />}
  </Box>
)
}