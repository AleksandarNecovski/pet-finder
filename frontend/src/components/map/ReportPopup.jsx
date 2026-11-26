import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import CloseIcon from '@mui/icons-material/Close'
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined'
import PetAvatar from '../report/PetAvatar'
import StatusChip from '../report/StatusChip'
import { reportTitle } from '../../utils/reports'
import { timeAgo } from '../../utils/time'

import { useT } from '../../i18n/languageContext'

export default function ReportPopup({ report, onClose, onViewDetails }) {
  const [copied, setCopied] = useState(false)
  const { t } = useT()

  const handleShare = async () => {
    const url = `${window.location.origin}/reports/${report.id}`
    try {
      if (navigator.share) {
        await navigator.share({ title: `${reportTitle(report)} – Шапа`, url })
      } else {
        await navigator.clipboard.writeText(url)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    } catch {
      // the user closed the share dialog, nothing to do
    }
  }

  const place = report.address?.split(',')[0]

  return (
    <Box sx={{ width: 288 }}>
      <Box sx={{ display: 'flex', gap: 1.5 }}>
        <PetAvatar report={report} size={84} />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <StatusChip type={report.type} />
            <IconButton
              size="small"
              aria-label={t('common.close')}
              onClick={onClose}
              sx={{ minWidth: 32, minHeight: 32, mr: -0.5 }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
          <Typography fontWeight={700} noWrap sx={{ mt: 0.5 }}>
            {reportTitle(report)}{report.breed && ` · ${report.breed}`}
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            {place && `${place} · `}{timeAgo(report.createdAt)}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', gap: 1, mt: 1.5 }}>
        <Button fullWidth variant="contained" color="secondary" onClick={() => onViewDetails(report.id)}>
          {t('map.viewDetails')}
        </Button>
        <Button fullWidth variant="outlined" color="secondary" startIcon={<ShareOutlinedIcon />} onClick={handleShare}>
          {copied ? t('common.linkCopied') : t('common.share')}
        </Button>
      </Box>
    </Box>
  )
}