import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'

export default function ProfileSummary({ user, stats }) {
  const initials = user.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()

  return (
    <Paper
      sx={{
        p: { xs: 2, sm: 3 }, display: 'flex', alignItems: 'center', gap: 3,
        flexDirection: { xs: 'column', md: 'row' },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, minWidth: 0, width: '100%' }}>
        <Avatar sx={{ bgcolor: 'primary.main', width: { xs: 56, sm: 72 }, height: { xs: 56, sm: 72 }, fontSize: 24, fontWeight: 700 }}>
          {initials}
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h6" fontWeight={700} noWrap>{user.name}</Typography>
          <Typography color="text.secondary" noWrap>{user.email}</Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1.5, width: { xs: '100%', md: 'auto' } }}>
        {stats.map((s) => (
          <Box key={s.label} sx={{ px: { xs: 1.5, sm: 3 }, py: 1.5, borderRadius: 3, bgcolor: 'action.hover', minWidth: { md: 110 } }}>
            <Typography variant="h5" fontWeight={800} sx={{ color: s.color }}>{s.value}</Typography>
            <Typography variant="body2" color="text.secondary" fontWeight={600}>{s.label}</Typography>
          </Box>
        ))}
      </Box>
    </Paper>
  )
}