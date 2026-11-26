import Box from '@mui/material/Box'
import LinearProgress from '@mui/material/LinearProgress'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import Stepper from '@mui/material/Stepper'
import Typography from '@mui/material/Typography'

import { useT } from '../../i18n/languageContext'

export default function ReportStepper({ activeStep }) {
  const { t, raw } = useT()
  const STEPS = raw('newReport.steps')
  const current = Math.min(activeStep, STEPS.length - 1)

  return (
    <>
      {/* Tablet and desktop */}
      <Stepper
        activeStep={activeStep}
        sx={{
          display: { xs: 'none', sm: 'flex' },
          '& .MuiStepIcon-root.Mui-active': { color: 'secondary.main' },
          '& .MuiStepIcon-root.Mui-completed': { color: 'success.main' },
        }}
      >
        {STEPS.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {/* Mobile: compact version */}
      <Box sx={{ display: { xs: 'block', sm: 'none' } }}>
        <Typography variant="body2" fontWeight={600}>
          {t('newReport.stepOf', { n: current + 1, total: STEPS.length, name: STEPS[current] })}
        </Typography>
        <LinearProgress
          variant="determinate"
          color="secondary"
          value={((current + 1) / STEPS.length) * 100}
          sx={{ mt: 0.75, height: 6, borderRadius: 1 }}
        />
      </Box>
    </>
  )
}