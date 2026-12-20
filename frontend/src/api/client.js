import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

// Attach the JWT saved at login to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kaamly_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export function errorMessage(err) {
  return err?.response?.data?.message || err.message || 'Something went wrong'
}

export default api
