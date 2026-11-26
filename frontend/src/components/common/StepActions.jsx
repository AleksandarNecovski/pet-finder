import Box from '@mui/material/Box'
import Button from '@mui/material/Button'

export default function StepActions({ onBack, onNext, nextLabel, nextDisabled = false, loading = false }) {
  return (
    <Box
      sx={{
        display: 'flex', justifyContent: 'space-between', gap: 2,
        mt: 4, pt: 3, borderTop: 1, borderColor: 'divider',
      }}
    >
      <Button variant="outlined" color="secondary" size="large" onClick={onBack} disabled={loading}>
        Back
      </Button>
      <Button
        variant="contained"
        color="secondary"
        size="large"
        onClick={onNext}
        disabled={nextDisabled || loading}
        sx={{ flex: { xs: 1, sm: 'none' }, px: 4 }}
      >
        {nextLabel}
      </Button>
    </Box>
  )
}