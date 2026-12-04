import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import 'leaflet/dist/leaflet.css'
import './index.css'
import ColorModeProvider from './theme/ColorModeProvider'
import LanguageProvider from './i18n/LanguageProvider'
import App from './App.jsx'
import AuthProvider from './auth/AuthProvider'
import NotificationsProvider from './components/notifications/NotificationsProvider'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LanguageProvider>
      <ColorModeProvider>
        <BrowserRouter>
          <AuthProvider>
            <NotificationsProvider>
              <App />
            </NotificationsProvider>
          </AuthProvider>
        </BrowserRouter>
      </ColorModeProvider>
    </LanguageProvider>
  </StrictMode>,
)
