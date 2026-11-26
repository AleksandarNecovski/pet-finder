import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import SearchIcon from '@mui/icons-material/Search'
import PetsIcon from '@mui/icons-material/Pets'
import { useAuth } from '../auth/useAuth'
import { useT } from '../i18n/languageContext'
import PreferenceToggles from '../layout/PreferenceToggles'

const STEP_EMOJI = ['📸', '✨', '📍', '🔔']
const FEATURE_EMOJI = ['🗺️', '🤖', '🔒']

function Section({ children, sx }) {
  return (
    <Box component="section" sx={{ py: { xs: 6, md: 9 }, ...sx }}>
      <Container maxWidth="lg">{children}</Container>
    </Box>
  )
}

export default function Landing() {
  const { isAuthenticated, user } = useAuth()
  const { t, raw } = useT()
  const steps = raw('landing.steps')
  const features = raw('landing.features')

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100%' }}>
      {/* Top bar */}
      <Box component="header" sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}>
        <Container
          maxWidth="lg"
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, py: 1.5 }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography sx={{ fontSize: 28, lineHeight: 1 }}>🐾</Typography>
            <Typography variant="h6" fontWeight={700}>Шапа</Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <PreferenceToggles />
            {isAuthenticated ? (
              <Button component={RouterLink} to="/explore" variant="contained">
                {t('landing.openApp')}
              </Button>
            ) : (
              <>
                <Button component={RouterLink} to="/login" color="secondary" sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
                  {t('common.logIn')}
                </Button>
                <Button component={RouterLink} to="/register" variant="contained">{t('common.register')}</Button>
              </>
            )}
          </Box>
        </Container>
      </Box>

      {/* Hero */}
      <Section sx={{ pt: { xs: 5, md: 9 } }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1.2fr 1fr' },
            gap: { xs: 5, md: 8 },
            alignItems: 'center',
          }}
        >
          <Box>
            <Chip
              label={t('landing.poweredByAi')}
              sx={{ bgcolor: 'rgba(124,92,255,0.12)', color: 'ai.main', mb: 2 }}
            />
            <Typography
              component="h1"
              fontWeight={800}
              sx={{ fontSize: { xs: 34, sm: 44, md: 52 }, lineHeight: 1.1, mb: 2 }}
            >
              {t('landing.heroTitle')}{' '}
              <Box component="span" sx={{ color: 'primary.main' }}>{t('landing.heroAccent')}</Box>
            </Typography>
            <Typography color="text.secondary" sx={{ fontSize: { xs: 16, md: 18 }, mb: 4, maxWidth: 520 }}>
              {t('landing.heroText')}
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5 }}>
              <Button
                component={RouterLink}
                to="/new?type=LOST"
                variant="contained"
                size="large"
                color="error"
                startIcon={<SearchIcon />}
              >
                {t('landing.lostPet')}
              </Button>
              <Button
                component={RouterLink}
                to="/new?type=FOUND"
                variant="contained"
                size="large"
                color="success"
                startIcon={<PetsIcon />}
              >
                {t('landing.foundPet')}
              </Button>
            </Box>
            <Button component={RouterLink} to="/explore" color="secondary" sx={{ mt: 1.5, px: 0 }}>
              {t('landing.browseMap')}
            </Button>
          </Box>

          {/* Simple illustration made with MUI, no image needed */}
          <Paper sx={{ p: 3, position: 'relative', overflow: 'hidden' }} aria-hidden="true">
            <Box
              sx={{
                height: { xs: 200, md: 260 },
                borderRadius: 3,
                bgcolor: 'mapPlaceholder',
                position: 'relative',
              }}
            >
              <Typography sx={{ position: 'absolute', top: '22%', left: '18%', fontSize: 34 }}>📍</Typography>
              <Typography sx={{ position: 'absolute', top: '52%', left: '62%', fontSize: 34 }}>📍</Typography>
              <Chip label={t('type.chipLOST')} size="small" color="error" sx={{ position: 'absolute', top: '16%', left: '30%' }} />
              <Chip label={t('type.chipFOUND')} size="small" color="success" sx={{ position: 'absolute', top: '46%', left: '66%' }} />
            </Box>
            <Box
              sx={{
                mt: 2, p: 2, borderRadius: 3, display: 'flex', alignItems: 'center', gap: 2,
                bgcolor: 'rgba(124,92,255,0.10)',
              }}
            >
              <Typography sx={{ fontSize: 32 }}>🐶</Typography>
              <Box sx={{ flex: 1 }}>
                <Typography fontWeight={700}>{t('landing.possibleMatch')}</Typography>
                <Typography variant="body2" color="text.secondary">{t('landing.sampleMatch')}</Typography>
              </Box>
              <Typography fontWeight={800} sx={{ color: 'ai.main', fontSize: 24 }}>86%</Typography>
            </Box>
          </Paper>
        </Box>
      </Section>

      {/* How it works */}
      <Section sx={{ bgcolor: 'background.paper' }}>
        <Typography variant="h4" component="h2" fontWeight={700} sx={{ mb: 1, textAlign: 'center' }}>
          {t('landing.howTitle')}
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 5, textAlign: 'center' }}>
          {t('landing.howSubtitle')}
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
            gap: 3,
          }}
        >
          {steps.map((s, i) => (
            <Paper key={s.title} variant="outlined" sx={{ p: 3 }}>
              <Typography sx={{ fontSize: 36, mb: 1 }}>{STEP_EMOJI[i]}</Typography>
              <Typography variant="caption" color="primary" fontWeight={700}>{t('landing.step', { n: i + 1 })}</Typography>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5 }}>{s.title}</Typography>
              <Typography variant="body2" color="text.secondary">{s.text}</Typography>
            </Paper>
          ))}
        </Box>
      </Section>

      {/* Features */}
      <Section>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: 3,
          }}
        >
          {features.map((f, i) => (
            <Paper key={f.title} sx={{ p: 3 }}>
              <Typography sx={{ fontSize: 36, mb: 1 }}>{FEATURE_EMOJI[i]}</Typography>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5 }}>{f.title}</Typography>
              <Typography color="text.secondary">{f.text}</Typography>
            </Paper>
          ))}
        </Box>
      </Section>

      {/* Final call to action */}
      {!isAuthenticated && (
        <Section sx={{ pt: 0 }}>
          <Paper
            sx={{
              p: { xs: 4, md: 6 }, textAlign: 'center',
              bgcolor: 'secondary.main', color: 'secondary.contrastText',
            }}
          >
            <Typography variant="h4" component="h2" fontWeight={700} sx={{ mb: 1 }}>
              {t('landing.ctaTitle')}
            </Typography>
            <Typography sx={{ opacity: 0.8, mb: 3 }}>
              {t('landing.ctaText')}
            </Typography>
            <Button component={RouterLink} to="/register" variant="contained" size="large">
              {t('landing.ctaButton')}
            </Button>
          </Paper>
        </Section>
      )}

      <Box component="footer" sx={{ py: 3, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          © {new Date().getFullYear()} Шапа 🐾
          {isAuthenticated && ` · ${t('landing.loggedInAs', { name: user.name })}`}
        </Typography>
      </Box>
    </Box>
  )
}
