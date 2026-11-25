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

export default function Register() {
  const { register, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated) return <Navigate to="/explore" replace />

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const validate = () => {
    const next = {}
    if (form.name.trim().length < 2) next.name = 'Enter your name'
    if (!isEmail(form.email)) next.email = 'Enter a valid email address'
    if (!/^\+?[0-9\s-]{8,15}$/.test(form.phone)) next.phone = 'Enter a valid phone number'
    if (form.password.length < 8) next.password = 'At least 8 characters'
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
      setServerError(getErrorMessage(err, 'Registration failed. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Create an account" subtitle="Your phone number is shown only to logged-in users.">
      <Box component="form" onSubmit={handleSubmit} noValidate sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {serverError && <Alert severity="error">{serverError}</Alert>}
        <TextField
          label="Name" name="name" autoComplete="name"
          value={form.name} onChange={handleChange}
          error={!!errors.name} helperText={errors.name} fullWidth
        />
        <TextField
          label="Email" name="email" type="email" autoComplete="email"
          value={form.email} onChange={handleChange}
          error={!!errors.email} helperText={errors.email} fullWidth
        />
        <TextField
          label="Phone" name="phone" type="tel" autoComplete="tel"
          value={form.phone} onChange={handleChange}
          error={!!errors.phone} helperText={errors.phone} fullWidth
        />
        <TextField
          label="Password" name="password" type="password" autoComplete="new-password"
          value={form.password} onChange={handleChange}
          error={!!errors.password} helperText={errors.password} fullWidth
        />
        <Button type="submit" variant="contained" size="large" disabled={loading}>
          {loading ? 'Creating account…' : 'Register'}
        </Button>
        <Typography variant="body2" color="text.secondary" textAlign="center">
          Already have an account?{' '}
          <Link component={RouterLink} to="/login" fontWeight={600}>Log in</Link>
        </Typography>
      </Box>
    </AuthLayout>
  )
}