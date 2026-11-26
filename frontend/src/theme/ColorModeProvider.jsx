import { useCallback, useEffect, useMemo, useState } from 'react'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import GlobalStyles from '@mui/material/GlobalStyles'
import { createAppTheme } from './theme'
import { ColorModeContext } from './colorModeContext'

const STORAGE_KEY = 'colorMode'

// The saved choice, otherwise the device setting
function initialMode() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // storage blocked: fall through to the device setting
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export default function ColorModeProvider({ children }) {
  const [mode, setMode] = useState(initialMode)
  const theme = useMemo(() => createAppTheme(mode), [mode])

  useEffect(() => {
    document.documentElement.style.colorScheme = mode // native inputs, scrollbars
  }, [mode])

  const toggleMode = useCallback(() => {
    setMode((m) => {
      const next = m === 'dark' ? 'light' : 'dark'
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        // not saved, still switches for this visit
      }
      return next
    })
  }, [])

  const value = useMemo(() => ({ mode, toggleMode }), [mode, toggleMode])

  return (
    <ColorModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <GlobalStyles
          styles={{
            // Leaflet popups are plain HTML: give them the theme's paper color
            '.report-popup .leaflet-popup-content-wrapper, .report-popup .leaflet-popup-tip': {
              background: theme.palette.background.paper,
              color: theme.palette.text.primary,
            },
            // Dark map: invert the light OpenStreetMap tiles (pins are in another pane and keep their colors)
            ...(mode === 'dark' && {
              '.leaflet-tile-pane': { filter: 'invert(1) hue-rotate(180deg) brightness(0.9) contrast(0.9)' },
              '.leaflet-container': { background: '#1b1e24' },
              '.leaflet-control-attribution': { background: 'rgba(24,26,32,0.8) !important', color: '#A1A6B0' },
              '.leaflet-control-attribution a': { color: '#C9CDD4' },
            }),
          }}
        />
        {children}
      </ThemeProvider>
    </ColorModeContext.Provider>
  )
}
