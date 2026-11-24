const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms))

let reports = [
  {
    id: 1, userId: 1, type: 'LOST', species: 'dog', breed: 'Beagle',
    colors: 'white, brown', size: 'medium', features: 'red collar',
    description: 'Изгубено куче, бигл со црвена алка.',
    imageUrl: null, lat: 41.9981, lng: 21.4254, address: 'Центар, Скопје',
    eventDate: '2026-11-21', status: 'ACTIVE', createdAt: '2026-11-21T10:00:00Z',
  },
  {
    id: 2, userId: 2, type: 'FOUND', species: 'dog', breed: 'Beagle',
    colors: 'white, brown', size: 'medium', features: 'red collar',
    description: 'Најдено куче, личи на бигл.',
    imageUrl: null, lat: 42.0042, lng: 21.4101, address: 'Карпош, Скопје',
    eventDate: '2026-11-22', status: 'ACTIVE', createdAt: '2026-11-22T14:30:00Z',
  },
  {
    id: 3, userId: 2, type: 'LOST', species: 'cat', breed: 'European Shorthair',
    colors: 'gray', size: 'small', features: 'green eyes',
    description: 'Изгубена сива мачка.',
    imageUrl: null, lat: 41.9875, lng: 21.4620, address: 'Аеродром, Скопје',
    eventDate: '2026-11-20', status: 'ACTIVE', createdAt: '2026-11-20T08:15:00Z',
  },
]

let matches = [
  { id: 1, lostReportId: 1, foundReportId: 2, score: 0.86, distanceM: 1200, status: 'NEW', createdAt: '2026-11-22T14:31:00Z' },
]

let notifications = [
  { id: 1, matchId: 1, message: 'Possible match: Found dog 1.2 km away, 1 day ago', isRead: false, createdAt: '2026-11-22T14:31:00Z' },
]

export const register = async (data) => { await delay(); return { id: 99, name: data.name, email: data.email } }
export const login = async (data) => {
  await delay()
  return { token: 'mock-token', user: { id: 1, name: 'Test User', email: data.email } }
}

export const analyzeImage = async () => {
  await delay(1500) // simulates AI thinking, useful for building the loading state
  return {
    species: 'dog', breed: 'Beagle', colors: 'white, brown', size: 'medium',
    features: 'red collar', description: 'Куче бигл со бела и кафена боја и црвена алка.',
    imageUrl: null,
  }
}

export const getReports = async ({ type, species } = {}) => {
  await delay()
  return reports.filter((r) => (!type || r.type === type) && (!species || r.species === species))
}
export const getReport = async (id) => { await delay(); return reports.find((r) => r.id === Number(id)) }
export const getMyReports = async () => { await delay(); return reports.filter((r) => r.userId === 1) }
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

export const getMatches = async (reportId) => {
  await delay()
  return matches.filter((m) => m.lostReportId === Number(reportId) || m.foundReportId === Number(reportId))
}
export const updateMatch = async (id, status) => {
  await delay()
  matches = matches.map((m) => (m.id === Number(id) ? { ...m, status } : m))
  return matches.find((m) => m.id === Number(id))
}

export const getNotifications = async () => { await delay(200); return notifications }
export const markNotificationRead = async (id) => {
  notifications = notifications.map((n) => (n.id === Number(id) ? { ...n, isRead: true } : n))
}