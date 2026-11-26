import { useState } from 'react'
import { Link as RouterLink, Navigate, useNavigate } from 'react-router-dom'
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

export default function Register() {
  const { register, isAuthenticated } = useAuth()
  const { t } = useT()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated) return <Navigate to="/explore" replace />

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const validate = () => {
    const next = {}
    if (form.name.trim().length < 2) next.name = t('auth.errors.name')
    if (!isEmail(form.email)) next.email = t('auth.errors.email')
    if (!/^\+?[0-9\s-]{8,15}$/.test(form.phone)) next.phone = t('auth.errors.phone')
    if (form.password.length < 8) next.password = t('auth.errors.passwordLength')
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    if (!validate()) return
    setLoading(true)
    try {
      await register(form)
      navigate('/explore', { replace: true })
    } catch (err) {
      setServerError(getErrorMessage(err, t('auth.errors.registerFailed')))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title={t('auth.registerTitle')} subtitle={t('auth.registerSubtitle')}>
      <Box component="form" onSubmit={handleSubmit} noValidate sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {serverError && <Alert severity="error">{serverError}</Alert>}
        <TextField
          label={t('auth.name')} name="name" autoComplete="name"
          value={form.name} onChange={handleChange}
          error={!!errors.name} helperText={errors.name} fullWidth
        />
        <TextField
          label={t('auth.email')} name="email" type="email" autoComplete="email"
          value={form.email} onChange={handleChange}
          error={!!errors.email} helperText={errors.email} fullWidth
        />
        <TextField
          label={t('auth.phone')} name="phone" type="tel" autoComplete="tel"
          value={form.phone} onChange={handleChange}
          error={!!errors.phone} helperText={errors.phone} fullWidth
        />
        <TextField
          label={t('auth.password')} name="password" type="password" autoComplete="new-password"
          value={form.password} onChange={handleChange}
          error={!!errors.password} helperText={errors.password} fullWidth
        />
        <Button type="submit" variant="contained" size="large" disabled={loading}>
          {loading ? t('auth.creatingAccount') : t('common.register')}
        </Button>
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
          {t('auth.haveAccount')}{' '}
          <Link component={RouterLink} to="/login" fontWeight={600}>{t('common.logIn')}</Link>
        </Typography>
      </Box>
    </AuthLayout>
  )
}