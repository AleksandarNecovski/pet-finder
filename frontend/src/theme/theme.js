import { createTheme } from '@mui/material/styles'

const theme = createTheme({
  // README breakpoints: mobile < 600, tablet 600-1199, desktop >= 1200
  breakpoints: { values: { xs: 0, sm: 600, md: 1200, lg: 1536, xl: 1920 } },
  palette: {
    primary: { main: '#F26B3A', contrastText: '#fff' },   // coral: brand
    secondary: { main: '#16171B', contrastText: '#fff' }, // ink
    error: { main: '#E5484D' },
    success: { main: '#1F9D61' },
    // custom colors, usable as color="ai.main", bgcolor="lost.main", etc.
    lost: { main: '#E5484D', contrastText: '#fff' },
    found: { main: '#1F9D61', contrastText: '#fff' },
    ai: { main: '#7C5CFF', contrastText: '#fff' },
    background: { default: '#F4F5F7', paper: '#FFFFFF' },
    text: { primary: '#16171B', secondary: '#5F6368' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 12, minHeight: 44 }, // 44px touch target
      },
    },
    MuiIconButton: {
      styleOverrides: { root: { minWidth: 44, minHeight: 44 } },
    },
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: 16, boxShadow: '0 2px 10px rgba(22,23,27,0.06)' },
      },
    },
    MuiPaper: {
      styleOverrides: { rounded: { borderRadius: 16 } },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600 } },
    },
  },
})

export default theme