import { reportTitle } from './reports'

// Returns 'shared' | 'copied' | 'cancelled'
export async function shareReport(report) {
  const url = `${window.location.origin}/reports/${report.id}`
  try {
    if (navigator.share) {
      await navigator.share({ title: `${reportTitle(report)} – Шапа`, url })
      return 'shared'
    }
    await navigator.clipboard.writeText(url)
    return 'copied'
  } catch {
    return 'cancelled'
  }
}