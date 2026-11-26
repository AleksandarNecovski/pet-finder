import { haversineMeters } from './distance'

const DAY_MS = 24 * 60 * 60 * 1000

// "DOG" -> "Dog"
export const capitalize = (s = '') => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase()

// Found pets usually have no name
export function reportTitle(report) {
  return report.name || (report.type === 'FOUND' ? 'Unknown' : capitalize(report.species))
}

function searchableText(report) {
  return [report.name, report.species, report.breed, report.colors, report.features, report.description, report.address]
    .flat() // colors and features are arrays
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

/**
 * The server handles radius, type and species.
 * Status, date range, text search, distance and sorting still happen here.
 */
export function prepareReports(reports, { origin, days, query, sort }) {
  const q = query.trim().toLowerCase()
  const cutoff = days ? Date.now() - days * DAY_MS : null

  return reports
    .filter((r) => r.status === 'ACTIVE')
    .filter((r) => !cutoff || new Date(r.eventDate ?? r.createdAt).getTime() >= cutoff)
    .filter((r) => !q || searchableText(r).includes(q))
    .map((r) => ({ ...r, distanceM: haversineMeters(origin, r) }))
    .sort(
      sort === 'newest'
        ? (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        : (a, b) => a.distanceM - b.distanceM,
    )
}

// "dog · beagle · white, brown · medium · red collar": the text the AI matching is based on
export const buildSummary = (r) =>
  [r.species, r.breed, r.colors?.join(', '), r.size, r.features?.join(', ')]
    .filter(Boolean)
    .map((s) => String(s).toLowerCase())
    .join(' · ')