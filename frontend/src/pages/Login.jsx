import { useState } from 'react'
import { Link as RouterLink, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AuthLayout from '../auth/AuthLayout'
import { useAuth } from '../auth/useAuth'
import { isEmail, getErrorMessage } from '../utils/validation'
import { useT } from '../i18n/languageContext'

export default function Login() {
  const { login, isAuthenticated } = useAuth()
  const { t } = useT()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from
  const redirectTo = from ? `${from.pathname}${from.search}` : '/explore'

  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated) return <Navigate to={redirectTo} replace />

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const validate = () => {
    const next = {}
    if (!isEmail(form.email)) next.email = t('auth.errors.email')
    if (!form.password) next.password = t('auth.errors.password')
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    if (!validate()) return
    setLoading(true)
    try {
      await login(form)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setServerError(getErrorMessage(err, t('auth.errors.wrongLogin')))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title={t('auth.loginTitle')} subtitle={t('auth.loginSubtitle')}>
      <Box component="form" onSubmit={handleSubmit} noValidate sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {serverError && <Alert severity="error">{serverError}</Alert>}
        <TextField
          label={t('auth.email')} name="email" type="email" autoComplete="email"
          value={form.email} onChange={handleChange}
          error={!!errors.email} helperText={errors.email} fullWidth
        />
        <TextField
          label={t('auth.password')} name="password" type="password" autoComplete="current-password"
          value={form.password} onChange={handleChange}
          error={!!errors.password} helperText={errors.password} fullWidth
        />
        <Button type="submit" variant="contained" size="large" disabled={loading}>
          {loading ? t('auth.loggingIn') : t('common.logIn')}
        </Button>
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
          {t('auth.noAccount')}{' '}
          <Link component={RouterLink} to="/register" fontWeight={600}>{t('common.register')}</Link>
        </Typography>
      </Box>
    </AuthLayout>
  )
}