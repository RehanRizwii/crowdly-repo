import api from './axios.js'

export const getFeed = () => api.get('/posts/feed').then(r => r.data)
export const getUserPosts = (username) => api.get('/posts/u/' + username).then(r => r.data)
export const getPost = (id) => api.get('/posts/' + id).then(r => r.data)
export const toggleLike = (id) => api.post('/posts/' + id + '/like').then(r => r.data)
export const createPost = (formData) => api.post('/posts', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data)
export const getComments = (postId) => api.get('/comments/' + postId).then(r => r.data)
export const addComment = (postId, text) => api.post('/comments/' + postId, { text }).then(r => r.data)
export const deletePost = (id) => api.delete('/posts/' + id).then(r => r.data)
export const archivePost = (id) => api.post('/posts/' + id + '/archive').then(r => r.data)
