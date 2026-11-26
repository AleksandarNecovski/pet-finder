import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'

export default function AiLabel({ children, ai }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.75 }}>
      <Typography variant="body2" fontWeight={600}>{children}</Typography>
      {ai && <AutoAwesomeIcon titleAccess="Filled in by AI" sx={{ fontSize: 15, color: 'ai.main' }} />}
    </Box>
  )
}