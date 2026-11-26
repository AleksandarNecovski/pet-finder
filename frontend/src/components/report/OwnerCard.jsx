import { Link as RouterLink, useLocation } from 'react-router-dom'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined'
import { useAuth } from '../../auth/useAuth'

import { useT } from '../../i18n/languageContext'

export default function OwnerCard({ report, isOwner }) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const { t } = useT()
  // Backend: contact = { name, phone, email, visible }; phone/email are null when not logged in
  const owner = report.contact
  const initials = (owner?.name ?? '?').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()
  const role = report.type === 'LOST' ? t('owner.owner') : t('owner.finder')
  const hasContact = owner?.phone || owner?.email

  let contact
  if (isOwner) {
    contact = (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
        <Typography color="text.secondary">{t('owner.yourReport')}</Typography>
        <Button component={RouterLink} to="/my-reports" variant="outlined" color="secondary">{t('nav.myReports')}</Button>
      </Box>
    )
  } else if (!isAuthenticated) {
    contact = (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
        <Box
          sx={{
            flex: '1 1 200px', display: 'flex', alignItems: 'center', gap: 1,
            px: 2, minHeight: 48, borderRadius: 3, bgcolor: 'action.hover', color: 'text.secondary',
          }}
        >
          <LockOutlinedIcon fontSize="small" />
          <Typography variant="body2" fontWeight={600}>{t('owner.loginToSee')}</Typography>
        </Box>
        <Button
          component={RouterLink}
          to="/login"
          state={{ from: location }} // after login, come back to this page
          variant="contained"
          color="secondary"
          size="large"
        >
          {t('common.logIn')}
        </Button>
      </Box>
    )
  } else if (!hasContact) {
    contact = <Typography color="text.secondary">{t('owner.noContact')}</Typography>
  } else {
    contact = (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {owner.phone && (
          <Button
            component="a"
            href={`tel:${owner.phone.replace(/\s/g, '')}`}
            variant="outlined"
            color="secondary"
            startIcon={<PhoneOutlinedIcon />}
            sx={{ justifyContent: 'flex-start' }}
          >
            {owner.phone}
          </Button>
        )}
        {owner.email && (
          <Button
            component="a"
            href={`mailto:${owner.email}`}
            variant="outlined"
            color="secondary"
            startIcon={<EmailOutlinedIcon />}
            sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
          >
            {owner.email}
          </Button>
        )}
      </Box>
    )
  }

  return (
    <Paper sx={{ p: { xs: 2, sm: 3 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48, fontWeight: 700 }}>{initials}</Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography fontWeight={700} noWrap>{owner?.name ?? t('common.unknownUser')}</Typography>
          <Typography variant="body2" color="text.secondary">{role}</Typography>
        </Box>
      </Box>
      {contact}
    </Paper>
  )
}