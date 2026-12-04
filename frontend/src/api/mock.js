import { haversineMeters } from '../utils/distance'

const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms))

const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })

// Dates are relative to "now", so the "last 7 days" filter always has data to show
const hoursAgo = (h) => {
  const iso = new Date(Date.now() - h * 3600 * 1000).toISOString()
  return { createdAt: iso, eventDate: iso.slice(0, 10) }
}

// Coordinates are approximate points around Skopje
let reports = [
  { id: 1, userId: 1, type: 'LOST', name: 'Charlie', species: 'DOG', breed: 'Beagle', colors: ['white', 'brown'], size: 'MEDIUM', features: ['red collar'],
    description: 'Lost beagle with a red collar.', imageUrl: null, lat: 42.0005, lng: 21.412, address: 'Karpoš 2, Skopje', status: 'ACTIVE', ...hoursAgo(2) },
  { id: 2, userId: 2, type: 'FOUND', name: null, species: 'DOG', breed: 'Beagle', colors: ['white', 'brown'], size: 'MEDIUM', features: ['red collar'],
    description: 'Found dog that looks like a beagle.', imageUrl: null, lat: 42.0042, lng: 21.4101, address: 'Karpoš 1, Skopje', status: 'ACTIVE', ...hoursAgo(26) },
  { id: 3, userId: 2, type: 'LOST', name: 'Luna', species: 'CAT', breed: 'European Shorthair', colors: ['gray'], size: 'SMALL', features: ['green eyes'],
    description: 'Lost gray cat with green eyes.', imageUrl: null, lat: 41.979, lng: 21.464, address: 'Aerodrom, Skopje', status: 'ACTIVE', ...hoursAgo(30) },
  { id: 4, userId: 3, type: 'FOUND', name: null, species: 'CAT', breed: 'British Shorthair', colors: ['gray'], size: 'SMALL', features: ['blue-gray fur'],
    description: 'Found gray cat, very calm.', imageUrl: null, lat: 41.9992, lng: 21.43, address: 'Centar, Skopje', status: 'ACTIVE', ...hoursAgo(0.6) },
  { id: 5, userId: 3, type: 'FOUND', name: null, species: 'DOG', breed: 'Labrador (yellow)', colors: ['yellow'], size: 'LARGE', features: ['no collar'],
    description: 'Found yellow labrador, friendly.', imageUrl: null, lat: 41.98, lng: 21.46, address: 'Aerodrom, Skopje', status: 'ACTIVE', ...hoursAgo(5) },
  { id: 6, userId: 2, type: 'LOST', name: 'Miki', species: 'CAT', breed: 'Domestic tabby', colors: ['orange'], size: 'SMALL', features: ['white paws'],
    description: 'Lost orange cat with white paws.', imageUrl: null, lat: 42.01, lng: 21.35, address: 'Ѓорче Петров, Skopje', status: 'ACTIVE', ...hoursAgo(30) },
  { id: 7, userId: 1, type: 'LOST', name: 'Bongo', species: 'DOG', breed: 'Mixed breed', colors: ['brown'], size: 'MEDIUM', features: ['blue collar'],
    description: 'Lost brown dog with a blue collar.', imageUrl: null, lat: 41.957, lng: 21.445, address: 'Kisela Voda, Skopje', status: 'ACTIVE', ...hoursAgo(50) },
  { id: 8, userId: 3, type: 'FOUND', name: null, species: 'DOG', breed: 'Siberian Husky', colors: ['gray', 'white'], size: 'LARGE', features: ['blue eyes'],
    description: 'Found husky with blue eyes.', imageUrl: null, lat: 42.015, lng: 21.44, address: 'Čair, Skopje', status: 'ACTIVE', ...hoursAgo(75) },
  { id: 9, userId: 2, type: 'LOST', name: 'Rex', species: 'DOG', breed: 'German Shepherd', colors: ['black', 'tan'], size: 'LARGE', features: ['limps on the left leg'],
    description: 'Lost shepherd, limping.', imageUrl: null, lat: 42.002, lng: 21.49, address: 'Gazi Baba, Skopje', status: 'ACTIVE', ...hoursAgo(220) },
  { id: 10, userId: 3, type: 'FOUND', name: null, species: 'OTHER', breed: 'Domestic rabbit', colors: ['white'], size: 'SMALL', features: ['long ears'],
    description: 'Found white rabbit.', imageUrl: null, lat: 41.993, lng: 21.435, address: 'Centar, Skopje', status: 'ACTIVE', ...hoursAgo(6) },
  { id: 11, userId: 1, type: 'LOST', name: 'Maks', species: 'DOG', breed: 'Border Collie', colors: ['black', 'white'], size: 'MEDIUM', features: ['one blue eye'],
    description: 'Lost border collie, found by a neighbour.', imageUrl: null, lat: 41.99, lng: 21.43, address: 'Centar, Skopje', status: 'RESOLVED', ...hoursAgo(400) },
]

let matches = [
  { id: 1, lostReportId: 1, foundReportId: 2, score: 0.86, distanceM: 1200, status: 'NEW', createdAt: '2026-11-22T14:31:00Z' },
  { id: 2, lostReportId: 1, foundReportId: 5, score: 0.71, distanceM: 4500, status: 'NEW', createdAt: '2026-11-20T09:10:00Z' },
  { id: 3, lostReportId: 7, foundReportId: 8, score: 0.74, distanceM: 2800, status: 'CONFIRMED', createdAt: '2026-11-18T17:45:00Z' },
]

let notifications = [
  { id: 1, type: 'NEW_MATCH', matchId: 1, reportId: 1, score: 0.89, distanceM: 1200, isRead: false, createdAt: hoursAgo(26).createdAt },
  { id: 2, type: 'NEW_MATCH', matchId: 2, reportId: 1, score: 0.71, distanceM: 4500, isRead: false, createdAt: hoursAgo(72).createdAt },
  { id: 3, type: 'MATCH_CONFIRMED', matchId: 3, reportId: 7, score: 0.74, distanceM: 2800, isRead: true, createdAt: hoursAgo(120).createdAt },
]

export const register = async (data) => { await delay(); return { id: 99, name: data.name, email: data.email } }
export const login = async (data) => {
  await delay()
  return { token: 'mock-token', user: { id: 1, name: 'Test User', email: data.email } }
}

// Same shape as the real backend: always "200", AI failure = analyzed:false + message (the photo is kept)
const MOCK_DESCRIPTION = {
  analyzed: true, message: null,
  species: 'DOG', breed: 'Beagle', colors: ['white', 'brown'], size: 'MEDIUM',
  features: ['red collar', 'white spot on the chest'],
  description: 'Куче бигл со бела и кафена боја и црвена алка.',
}

export const analyzeImage = async (file) => {
  const [imageUrl] = await Promise.all([file ? fileToDataUrl(file) : null, delay(1500)]) // 1.5 s simulates AI thinking
  // A file with "fail" in its name simulates an AI failure
  if (file?.name?.toLowerCase().includes('fail')) {
    return { analyzed: false, message: 'AI не успеа да ја анализира сликата. Пополнете рачно.', imageUrl }
  }
  return { ...MOCK_DESCRIPTION, imageUrl }
}

export const describeImage = async (imageUrl) => {
  await delay(1500)
  return { ...MOCK_DESCRIPTION, description: 'Бигл со бело-кафеаво крзно, црвен оков и бела дамка на градите.', imageUrl }
}

export const uploadImage = async (file) => {
  await delay()
  return { imageUrl: await fileToDataUrl(file) }
}

export const getReports = async ({ lat, lng, radiusKm, type, species } = {}) => {
  await delay()
  return reports.filter(
    (r) =>
      (!type || r.type === type) &&
      (!species || r.species === species) &&
      (lat == null || radiusKm == null || haversineMeters({ lat, lng }, r) <= radiusKm * 1000),
  )
}

// Like the backend, the details include the contact of the person who posted the report
const MOCK_USERS = {
  1: { name: 'Test User', phone: '+389 70 000 001', email: 'test@example.com' },
  2: { name: 'Ana Demo', phone: '+389 70 111 222', email: 'ana@example.com' },
  3: { name: 'Marko Demo', phone: null, email: 'marko@example.com' },
}
export const getReport = async (id) => {
  await delay()
  const report = reports.find((r) => r.id === Number(id))
  if (!report) return report
  const loggedIn = Boolean(localStorage.getItem('token'))
  const u = MOCK_USERS[report.userId] ?? { name: 'User', phone: null, email: null }
  return {
    ...report,
    contact: { name: u.name, phone: loggedIn ? u.phone : null, email: loggedIn ? u.email : null, visible: loggedIn },
  }
}
// Like the backend: active reports carry the number of NEW matches, resolved ones 0
const newMatchCount = (r) =>
  r.status === 'ACTIVE'
    ? matches.filter((m) => m.status === 'NEW' && (m.lostReportId === r.id || m.foundReportId === r.id)).length
    : 0
export const getMyReports = async () => {
  await delay()
  return reports.filter((r) => r.userId === 1).map((r) => ({ ...r, newMatchCount: newMatchCount(r) }))
}
// Only the description fields change; species, type, location and photo stay
export const updateReport = async (id, data) => {
  await delay()
  const { name, breed, size, colors, features, description, notes } = data
  reports = reports.map((r) =>
    r.id === Number(id) ? { ...r, name, breed, size, colors, features, description, notes } : r)
  const updated = reports.find((r) => r.id === Number(id))
  return { ...updated, newMatchCount: newMatchCount(updated) }
}
export const createReport = async (data) => {
  await delay()
  const report = { ...data, id: Date.now(), userId: 1, status: 'ACTIVE', createdAt: new Date().toISOString() }
  reports = [report, ...reports]
  return report
}
export const resolveReport = async (id) => {
  await delay()
  reports = reports.map((r) => (r.id === Number(id) ? { ...r, status: 'RESOLVED' } : r))
  return reports.find((r) => r.id === Number(id))
}

// Like the real backend: a match carries both reports (with contact), not just their ids
const withReports = async (m) => {
  const [lostReport, foundReport] = await Promise.all([getReport(m.lostReportId), getReport(m.foundReportId)])
  return { ...m, lostReport, foundReport }
}

export const getMatches = async (reportId) => {
  await delay()
  const list = matches.filter((m) => m.lostReportId === Number(reportId) || m.foundReportId === Number(reportId))
  return Promise.all(list.map(withReports))
}
export const updateMatch = async (id, status) => {
  await delay()
  matches = matches.map((m) => (m.id === Number(id) ? { ...m, status } : m))
  return withReports(matches.find((m) => m.id === Number(id)))
}

export const getNotifications = async () => {
  await delay(200)
  return [...notifications].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

export const markNotificationRead = async (id) => {
  await delay(150)
  notifications = notifications.map((n) => (n.id === Number(id) ? { ...n, isRead: true } : n))
}

export const markAllNotificationsRead = async () => {
  await delay(150)
  notifications = notifications.map((n) => ({ ...n, isRead: true }))
}