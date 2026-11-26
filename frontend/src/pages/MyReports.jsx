import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

import { useT } from '../i18n/languageContext'
import { HeaderToggles } from '../layout/PreferenceToggles'

export default function MyReports() {
  const { t } = useT()
  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Typography variant="h5" component="h1" fontWeight={700}>{t('myReports.title')}</Typography>
        <HeaderToggles />
      </Box>
      <Typography color="text.secondary">{t('myReports.placeholder')}</Typography>
    </Box>
  )
}