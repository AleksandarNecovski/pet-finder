import { createTheme } from '@mui/material/styles'

// Colors that change between light and dark mode
const PALETTES = {
  light: {
    secondary: { main: '#16171B', contrastText: '#fff' }, // ink
    background: { default: '#F4F5F7', paper: '#FFFFFF' },
    text: { primary: '#16171B', secondary: '#5F6368' },
    // background behind the pet emoji when there is no photo
    petTint: { DOG: '#FDE6DA', CAT: '#E6E8F5', OTHER: '#EEF0F3' },
    mapPlaceholder: '#E8EEF3',
  },
  dark: {
    secondary: { main: '#EDEEF0', contrastText: '#16171B' }, // ink becomes light on dark
    background: { default: '#0F1115', paper: '#181A20' },
    text: { primary: '#EDEEF0', secondary: '#A1A6B0' },
    divider: 'rgba(255,255,255,0.12)',
    petTint: { DOG: '#3A2A22', CAT: '#272A3A', OTHER: '#24272E' },
    mapPlaceholder: '#232730',
  },
}

export function createAppTheme(mode = 'light') {
  return createTheme({
    // README breakpoints: mobile < 600, tablet 600-1199, desktop >= 1200
    breakpoints: { values: { xs: 0, sm: 600, md: 1200, lg: 1536, xl: 1920 } },
    palette: {
      mode,
      primary: { main: '#F26B3A', contrastText: '#fff' }, // coral: brand
      error: { main: '#E5484D' },
      success: { main: '#1F9D61' },
      // custom colors, usable as color="ai.main", bgcolor="lost.main", etc.
      lost: { main: '#E5484D', contrastText: '#fff' },
      found: { main: '#1F9D61', contrastText: '#fff' },
      ai: { main: mode === 'dark' ? '#9B85FF' : '#7C5CFF', contrastText: '#fff' },
      ...PALETTES[mode],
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
          root: {
            borderRadius: 16,
            boxShadow: mode === 'dark' ? '0 2px 10px rgba(0,0,0,0.4)' : '0 2px 10px rgba(22,23,27,0.06)',
          },
        },
      },
      MuiPaper: {
        // MUI lightens dark papers with a gradient; plain colors look cleaner here
        styleOverrides: { root: { backgroundImage: 'none' }, rounded: { borderRadius: 16 } },
      },
      MuiChip: {
        styleOverrides: { root: { fontWeight: 600 } },
      },
    },
  })
}
