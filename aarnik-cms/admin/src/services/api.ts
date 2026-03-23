import axios from 'axios'
import { useAuthStore } from '../store/authStore'

const API_URL = import.meta.env.VITE_API_URL || '/api'

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Request: inject token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Response: handle 401 → refresh token
let refreshing = false
let queue: Array<{ resolve: (v: string) => void; reject: (e: unknown) => void }> = []

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true
      const { refreshToken, setAuth, clearAuth, user } = useAuthStore.getState()

      if (!refreshToken) { clearAuth(); window.location.href = '/login'; return Promise.reject(err) }

      if (refreshing) {
        return new Promise((resolve, reject) => {
          queue.push({ resolve, reject })
        }).then((token) => { original.headers.Authorization = `Bearer ${token}`; return api(original) })
      }

      refreshing = true
      try {
        const { data } = await axios.post(`${API_URL}/auth/refresh-token`, { refreshToken })
        setAuth(user!, data.accessToken, data.refreshToken)
        queue.forEach(({ resolve }) => resolve(data.accessToken))
        queue = []
        original.headers.Authorization = `Bearer ${data.accessToken}`
        return api(original)
      } catch {
        clearAuth()
        window.location.href = '/login'
        return Promise.reject(err)
      } finally {
        refreshing = false
      }
    }
    return Promise.reject(err)
  }
)

// ─── API helpers ──────────────────────────────────────────────
export const authAPI = {
  login: (email: string, password: string) => api.post('/auth/login', { email, password }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  changePassword: (data: object) => api.patch('/auth/change-password', data),
  getUsers: () => api.get('/auth/users'),
  createUser: (data: object) => api.post('/auth/users', data),
  updateUser: (id: string, data: object) => api.patch(`/auth/users/${id}`, data),
  deleteUser: (id: string) => api.delete(`/auth/users/${id}`),
}

export const productAPI = {
  getAll: (params?: object) => api.get('/products', { params }),
  getById: (id: string) => api.get(`/products/${id}`),
  create: (data: object) => api.post('/products', data),
  update: (id: string, data: object) => api.patch(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
  uploadImages: (data: FormData) => api.post('/products/upload-images', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  bulkUpdate: (ids: string[], update: object) => api.post('/products/bulk-update', { ids, update }),
}

export const categoryAPI = {
  getAll: (params?: object) => api.get('/categories', { params }),
  getById: (id: string) => api.get(`/categories/${id}`),
  create: (data: object) => api.post('/categories', data),
  update: (id: string, data: object) => api.patch(`/categories/${id}`, data),
  delete: (id: string) => api.delete(`/categories/${id}`),
  reorder: (orders: object[]) => api.post('/categories/reorder', { orders }),
}

export const orderAPI = {
  getAll: (params?: object) => api.get('/orders', { params }),
  getById: (id: string) => api.get(`/orders/${id}`),
  updateStatus: (id: string, data: object) => api.patch(`/orders/${id}/status`, data),
  addNote: (id: string, text: string) => api.post(`/orders/${id}/notes`, { text }),
  getStats: () => api.get('/orders/stats'),
}

export const cmsAPI = {
  getHomepage: () => api.get('/cms/homepage'),
  updateHomepageSection: (key: string, data: object) => api.put(`/cms/homepage/${key}`, data),
  getAllBanners: () => api.get('/cms/admin/banners'),
  createBanner: (data: object) => api.post('/cms/banners', data),
  updateBanner: (id: string, data: object) => api.put(`/cms/banners/${id}`, data),
  deleteBanner: (id: string) => api.delete(`/cms/banners/${id}`),
  getAllTestimonials: () => api.get('/cms/admin/testimonials'),
  createTestimonial: (data: object) => api.post('/cms/testimonials', data),
  updateTestimonial: (id: string, data: object) => api.put(`/cms/testimonials/${id}`, data),
  deleteTestimonial: (id: string) => api.delete(`/cms/testimonials/${id}`),
  getPages: () => api.get('/cms/pages'),
  getPage: (id: string) => api.get(`/cms/pages/${id}`),
  createPage: (data: object) => api.post('/cms/pages', data),
  updatePage: (id: string, data: object) => api.put(`/cms/pages/${id}`, data),
  deletePage: (id: string) => api.delete(`/cms/pages/${id}`),
}

export const mediaAPI = {
  getAll: (params?: object) => api.get('/media', { params }),
  upload: (data: FormData) => api.post('/media/upload', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id: string, data: object) => api.patch(`/media/${id}`, data),
  delete: (id: string) => api.delete(`/media/${id}`),
  bulkDelete: (ids: string[]) => api.delete('/media/bulk', { data: { ids } }),
}

export const settingsAPI = {
  getAll: (params?: object) => api.get('/settings', { params }),
  update: (data: object) => api.put('/settings', data),
}

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
}
