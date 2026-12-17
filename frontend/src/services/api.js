import axios from 'axios'

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  headers: { 'Content-Type': 'application/json' },
})

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('dsh_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const api = API
export const get = (url) => api.get(url)
export const post = (url, data) => api.post(url, data)
export const put = (url, data) => api.put(url, data)
export const remove = (url) => api.delete(url)
export const formPost = (url, formData) =>
  api.post(url, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
