import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'

import { useT } from '../../i18n/languageContext'

const OPTIONS = [
  { value: 'LOST', labelKey: 'newReport.lostToggle', color: 'lost.main', tint: 'rgba(229,72,77,0.10)' },
  { value: 'FOUND', labelKey: 'newReport.foundToggle', color: 'found.main', tint: 'rgba(31,157,97,0.10)' },
]

export default function ReportTypeToggle({ value, onChange }) {
  const { t } = useT()
  return (
    <Box
      role="group"
      aria-label={t('filters.reportType')}
      sx={{
        display: 'inline-flex', gap: 0.5, p: 0.5, borderRadius: 99, maxWidth: '100%', width: { xs: '100%', sm: 'auto' },
        bgcolor: 'background.paper', border: 1, borderColor: 'divider',
      }}
    >
      {OPTIONS.map((o) => {
        const selected = value === o.value
        return (
          <ButtonBase
            key={o.value}
            onClick={() => onChange(o.value)}
            aria-pressed={selected}
            sx={{
              typography: 'body2', fontWeight: 700, whiteSpace: 'nowrap',
              display: 'flex', alignItems: 'center',
              flex: { xs: '1 1 0', sm: 'none' }, minWidth: 0, justifyContent: 'center', px: { xs: 1, sm: 2.5 }, minHeight: 44, borderRadius: 99,
              fontSize: { xs: 13, sm: 14 }, gap: { xs: 0.75, sm: 1 },
              border: 1, borderColor: selected ? o.color : 'transparent',
              bgcolor: selected ? o.tint : 'transparent',
              color: selected ? o.color : 'text.primary',
            }}
          >
            <Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: o.color }} />
            {t(o.labelKey)}
          </ButtonBase>
        )
      })}
    </Box>
  )
}