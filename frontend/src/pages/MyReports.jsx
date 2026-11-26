import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

import { useT } from '../i18n/languageContext'

export default function MyReports() {
  const { t } = useT()
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" fontWeight={700}>{t('myReports.title')}</Typography>
      <Typography color="text.secondary">{t('myReports.placeholder')}</Typography>
    </Box>
  )
}