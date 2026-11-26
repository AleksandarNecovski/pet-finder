import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined'
import { useColorMode } from '../theme/colorModeContext'
import { useT } from '../i18n/languageContext'

// The switches at the top right of a page header. Hidden on phones: there they are in the "More" menu.
export function HeaderToggles() {
  return (
    <Box sx={{ display: { xs: 'none', sm: 'flex' }, ml: 'auto', flexShrink: 0 }}>
      <PreferenceToggles />
    </Box>
  )
}

// Light/dark and МК/EN switches: page headers, the landing page and the login pages
export default function PreferenceToggles({ vertical = false, placement = 'bottom' }) {
  const { mode, toggleMode } = useColorMode()
  const { t, lang, setLang } = useT()
  const themeLabel = mode === 'dark' ? t('prefs.lightMode') : t('prefs.darkMode')

  return (
    <Box sx={{ display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: 'center', gap: 0.5 }}>
      <Tooltip title={themeLabel} placement={placement}>
        <IconButton aria-label={themeLabel} onClick={toggleMode} sx={{ color: 'text.secondary' }}>
          {mode === 'dark' ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
        </IconButton>
      </Tooltip>
      <Tooltip title={t('prefs.switchLanguage')} placement={placement}>
        <Button
          onClick={() => setLang(lang === 'mk' ? 'en' : 'mk')}
          aria-label={t('prefs.switchLanguage')}
          color="inherit"
          sx={{ minWidth: 44, px: 1, fontWeight: 700, color: 'text.secondary' }}
        >
          {t('prefs.otherLanguageCode')}
        </Button>
      </Tooltip>
    </Box>
  )
}
