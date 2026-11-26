import { getLocale, t } from '../i18n/i18n'

export function timeAgo(iso) {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (minutes < 1) return t('time.justNow')
  if (minutes < 60) return t('time.minAgo', { n: minutes })
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return t('time.hoursAgo', { n: hours })
  const days = Math.floor(hours / 24)
  return days === 1 ? t('time.yesterday') : t('time.daysAgo', { n: days })
}

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString(getLocale(), { dateStyle: 'medium', timeStyle: 'short' })

export const formatShortDate = (iso) =>
  new Date(iso).toLocaleDateString(getLocale(), { day: 'numeric', month: 'short' })
