import axios from 'axios'

const client = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

// Attach the JWT token to every request if the user is logged in
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export default client