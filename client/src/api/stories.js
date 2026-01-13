import api from './axios.js'
export const getStoriesFeed = () => api.get('/stories/feed').then(r => r.data)
export const getUserStories = (username) => api.get('/stories/u/' + username).then(r => r.data)
export const createStory = (formData) => api.post('/stories', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data)
