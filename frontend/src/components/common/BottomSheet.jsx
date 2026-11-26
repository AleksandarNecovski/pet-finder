import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'

import { useT } from '../../i18n/languageContext'

// Tap the handle to slide the list up or down
export default function BottomSheet({ open, onToggle, title, children }) {
  const { t } = useT()
  return (
    <Paper
      elevation={8}
      square
      sx={{
        position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 2,
        height: open ? '70%' : 76,
        transition: 'height .25s ease',
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
        borderTopLeftRadius: 20, borderTopRightRadius: 20,
      }}
    >
      <ButtonBase
        onClick={onToggle}
        aria-expanded={open}
        aria-label={open ? t('list.collapse') : t('list.expand')}
        sx={{ display: 'block', width: '100%', pt: 1, pb: 1.5, flexShrink: 0 }}
      >
        <Box sx={{ width: 40, height: 4, borderRadius: 2, bgcolor: 'divider', mx: 'auto', mb: 1 }} />
        <Typography component="span" fontWeight={700} sx={{ display: 'block' }}>
          {title}
        </Typography>
      </ButtonBase>
      <Box sx={{ flex: 1, overflowY: 'auto', px: 2, pb: 2 }}>{children}</Box>
    </Paper>
  )
}