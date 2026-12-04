import client from './client'

export const register = (data) => client.post('/auth/register', data).then((r) => r.data)
export const login = (data) => client.post('/auth/login', data).then((r) => r.data)

// The free Gemini AI usually answers in 2–10 s, but sometimes needs more than the default 15 s
const AI_TIMEOUT_MS = 60000

export const analyzeImage = (file) => {
  const form = new FormData()
  form.append('image', file)
  return client.post('/ai/analyze', form, { timeout: AI_TIMEOUT_MS }).then((r) => r.data)
}

// "Regenerate": describes a photo that is already uploaded, no new upload
export const describeImage = (imageUrl) =>
  client.post('/ai/describe', { imageUrl }, { timeout: AI_TIMEOUT_MS }).then((r) => r.data)

// Photo without AI: { imageUrl }
export const uploadImage = (file) => {
  const form = new FormData()
  form.append('image', file)
  return client.post('/images', form).then((r) => r.data)
}

export const getReports = (params) => client.get('/reports', { params }).then((r) => r.data)
export const getReport = (id) => client.get(`/reports/${id}`).then((r) => r.data)
export const getMyReports = () => client.get('/reports/mine').then((r) => r.data)
export const createReport = (data) => client.post('/reports', data).then((r) => r.data)
export const updateReport = (id, data) => client.put(`/reports/${id}`, data).then((r) => r.data)
export const resolveReport = (id) => client.put(`/reports/${id}/resolve`).then((r) => r.data)

export const getMatches = (reportId) => client.get(`/reports/${reportId}/matches`).then((r) => r.data)
export const updateMatch = (id, status) => client.put(`/matches/${id}`, { status }).then((r) => r.data)

export const getNotifications = () => client.get('/notifications').then((r) => r.data)
export const markNotificationRead = (id) => client.put(`/notifications/${id}/read`).then((r) => r.data)
export const markAllNotificationsRead = () => client.put('/notifications/read-all').then((r) => r.data)
