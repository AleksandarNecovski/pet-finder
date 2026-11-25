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

const steps = [
  { emoji: '📸', title: 'Upload a photo', text: 'Take a picture with your phone or choose one from your gallery.' },
  { emoji: '✨', title: 'AI fills in the details', text: 'Species, breed, colors and size are detected automatically. You just review them.' },
  { emoji: '📍', title: 'Pin the location', text: 'Choose a spot on the map or use your current GPS location.' },
  { emoji: '🔔', title: 'Get notified of matches', text: 'We compare lost and found pets within 5 km and alert both owners.' },
]

const features = [
  { emoji: '🗺️', title: 'Everything on a map', text: 'Red markers for lost pets, green for found ones. Filter by species, radius and date.' },
  { emoji: '🤖', title: 'Automatic matching', text: 'No need to scroll through hundreds of posts. We show you the likely matches with a percentage.' },
  { emoji: '🔒', title: 'Contact details stay protected', text: 'Phone and email are visible only to logged-in users.' },
]

function Section({ children, sx }) {
  return (
    <Box component="section" sx={{ py: { xs: 6, md: 9 }, ...sx }}>
      <Container maxWidth="lg">{children}</Container>
    </Box>
  )
}

export default function Landing() {
  const { isAuthenticated, user } = useAuth()

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100%' }}>
      {/* Top bar */}
      <Box component="header" sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}>
        <Container
          maxWidth="lg"
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 1.5 }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography sx={{ fontSize: 28, lineHeight: 1 }}>🐾</Typography>
            <Typography variant="h6" fontWeight={700}>Шапа</Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: 1 }}>
            {isAuthenticated ? (
              <Button component={RouterLink} to="/explore" variant="contained">
                Open the app
              </Button>
            ) : (
              <>
                <Button component={RouterLink} to="/login" color="secondary">Log in</Button>
                <Button component={RouterLink} to="/register" variant="contained">Register</Button>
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
              label="✨ Powered by AI"
              sx={{ bgcolor: 'rgba(124,92,255,0.12)', color: 'ai.main', mb: 2 }}
            />
            <Typography
              component="h1"
              fontWeight={800}
              sx={{ fontSize: { xs: 34, sm: 44, md: 52 }, lineHeight: 1.1, mb: 2 }}
            >
              Lost a pet? Found one?{' '}
              <Box component="span" sx={{ color: 'primary.main' }}>Let&apos;s bring them home.</Box>
            </Typography>
            <Typography color="text.secondary" sx={{ fontSize: { xs: 16, md: 18 }, mb: 4, maxWidth: 520 }}>
              Post a photo and a location. Our AI describes the pet and automatically looks for matches
              between lost and found reports near you.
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
                I lost a pet
              </Button>
              <Button
                component={RouterLink}
                to="/new?type=FOUND"
                variant="contained"
                size="large"
                color="success"
                startIcon={<PetsIcon />}
              >
                I found a pet
              </Button>
            </Box>
            <Button component={RouterLink} to="/explore" color="secondary" sx={{ mt: 1.5, px: 0 }}>
              Or browse the map →
            </Button>
          </Box>

          {/* Simple illustration made with MUI, no image needed */}
          <Paper sx={{ p: 3, position: 'relative', overflow: 'hidden' }} aria-hidden="true">
            <Box
              sx={{
                height: { xs: 200, md: 260 },
                borderRadius: 3,
                bgcolor: '#E8EEF3',
                position: 'relative',
              }}
            >
              <Typography sx={{ position: 'absolute', top: '22%', left: '18%', fontSize: 34 }}>📍</Typography>
              <Typography sx={{ position: 'absolute', top: '52%', left: '62%', fontSize: 34 }}>📍</Typography>
              <Chip label="LOST" size="small" color="error" sx={{ position: 'absolute', top: '16%', left: '30%' }} />
              <Chip label="FOUND" size="small" color="success" sx={{ position: 'absolute', top: '46%', left: '74%' }} />
            </Box>
            <Box
              sx={{
                mt: 2, p: 2, borderRadius: 3, display: 'flex', alignItems: 'center', gap: 2,
                bgcolor: 'rgba(124,92,255,0.10)',
              }}
            >
              <Typography sx={{ fontSize: 32 }}>🐶</Typography>
              <Box sx={{ flex: 1 }}>
                <Typography fontWeight={700}>Possible match</Typography>
                <Typography variant="body2" color="text.secondary">Found dog · 1.2 km away</Typography>
              </Box>
              <Typography fontWeight={800} sx={{ color: 'ai.main', fontSize: 24 }}>86%</Typography>
            </Box>
          </Paper>
        </Box>
      </Section>

      {/* How it works */}
      <Section sx={{ bgcolor: 'background.paper' }}>
        <Typography variant="h4" component="h2" fontWeight={700} textAlign="center" sx={{ mb: 1 }}>
          How it works
        </Typography>
        <Typography color="text.secondary" textAlign="center" sx={{ mb: 5 }}>
          From photo to possible match in a few minutes.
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
              <Typography sx={{ fontSize: 36, mb: 1 }}>{s.emoji}</Typography>
              <Typography variant="caption" color="primary" fontWeight={700}>STEP {i + 1}</Typography>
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
          {features.map((f) => (
            <Paper key={f.title} sx={{ p: 3 }}>
              <Typography sx={{ fontSize: 36, mb: 1 }}>{f.emoji}</Typography>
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
              Every minute counts
            </Typography>
            <Typography sx={{ opacity: 0.8, mb: 3 }}>
              Create a free account and post your first report today.
            </Typography>
            <Button component={RouterLink} to="/register" variant="contained" size="large">
              Create an account
            </Button>
          </Paper>
        </Section>
      )}

      <Box component="footer" sx={{ py: 3, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          © {new Date().getFullYear()} Шапа 🐾
          {isAuthenticated && ` · Logged in as ${user.name}`}
        </Typography>
      </Box>
    </Box>
  )
}