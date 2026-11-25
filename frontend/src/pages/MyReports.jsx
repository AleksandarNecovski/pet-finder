import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

export default function MyReports() {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" fontWeight={700}>My reports</Typography>
      <Typography color="text.secondary">Your reports will go here.</Typography>
    </Box>
  )
}