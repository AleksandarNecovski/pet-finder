import client from './client'

export const register = (data) => client.post('/auth/register', data).then((r) => r.data)
export const login = (data) => client.post('/auth/login', data).then((r) => r.data)

export const analyzeImage = (file) => {
  const form = new FormData()
  form.append('image', file)
  return client.post('/ai/analyze', form).then((r) => r.data)
}

export const getReports = (params) => client.get('/reports', { params }).then((r) => r.data)
export const getReport = (id) => client.get(`/reports/${id}`).then((r) => r.data)
export const getMyReports = () => client.get('/reports/mine').then((r) => r.data)
export const createReport = (data) => client.post('/reports', data).then((r) => r.data)
export const resolveReport = (id) => client.put(`/reports/${id}/resolve`).then((r) => r.data)

export const getMatches = (reportId) => client.get(`/reports/${reportId}/matches`).then((r) => r.data)
export const updateMatch = (id, status) => client.put(`/matches/${id}`, { status }).then((r) => r.data)

export const getNotifications = () => client.get('/notifications').then((r) => r.data)
export const markNotificationRead = (id) => client.put(`/notifications/${id}/read`).then((r) => r.data)