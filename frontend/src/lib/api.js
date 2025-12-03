import axios from 'axios'

const resolveBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL

  if (typeof window !== 'undefined') {
    const protocol = window.location.protocol
    const host = window.location.hostname
    const port = import.meta.env.VITE_API_PORT || '4000'
    return `${protocol}//${host}:${port}`
  }

  return 'http://localhost:4000'
}

const api = axios.create({
  baseURL: resolveBaseUrl(),
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config)=>{
  const token = localStorage.getItem('token')
  if(token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNREFUSED' || error.message?.includes('Network Error')) {
      error.message = 'الخادم غير متاح. تأكد من تشغيل الـAPI على http://localhost:4000'
    }
    return Promise.reject(error)
  }
)

export default api

