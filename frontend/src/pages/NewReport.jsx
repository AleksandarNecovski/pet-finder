import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

export default function NewReport() {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" fontWeight={700}>New report</Typography>
      <Typography color="text.secondary">4-step form will go here.</Typography>
    </Box>
  )
}