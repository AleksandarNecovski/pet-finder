import { t } from '../i18n/i18n'

const DAY_MS = 24 * 60 * 60 * 1000
const MAX_DISTANCE_M = 5000
const MAX_DAYS = 30

const clamp01 = (n) => Math.min(1, Math.max(0, n))

export const formatDays = (d) => (d === 0 ? t('time.sameDay') : t('time.days', { count: d }))

/**
 * Splits the score into its three parts, using the README formula:
 * score = 0.6 * description + 0.25 * (1 - distance / 5000) + 0.15 * (1 - days / 30)
 * "days" is the gap between the two reports' dates.
 */
export function matchBreakdown(match) {
  const when = (r) => new Date(r.eventDate ?? r.createdAt).getTime()
  const days = Math.abs(when(match.lostReport) - when(match.foundReport)) / DAY_MS

  const distance = clamp01(1 - match.distanceM / MAX_DISTANCE_M)
  const time = clamp01(1 - days / MAX_DAYS)
  const description = clamp01((match.score - 0.25 * distance - 0.15 * time) / 0.6)

  return { description, distance, time, days: Math.round(days) }
}