import api from './axios.js'

export const listNotifications = (limit = 20) => api.get('/notifications', { params: { limit } }).then(r => r.data)
export const markAllRead = () => api.post('/notifications/read').then(r => r.data)

// Create an EventSource for SSE stream with token
export function connectNotificationsStream () {
  const token = localStorage.getItem('token')
  const url = `/api/notifications/stream?token=${encodeURIComponent(token || '')}`
  const es = new EventSource(url)
  return es
}
