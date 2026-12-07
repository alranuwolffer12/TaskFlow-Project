import axios from 'axios'

// Satu pengaturan Axios yang dipakai seluruh aplikasi.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    Accept: 'application/json',
  },
})

// Sebelum setiap request dikirim, sisipkan token login jika ada.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Setelah backend menjawab: jika 401 (token tidak valid/kedaluwarsa), keluarkan pengguna.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url ?? ''
    const isAuthRequest = url.includes('/login') || url.includes('/register')

    // Salah password di halaman login bukan 401, tetapi kita tetap jaga agar tidak looping.
    if (error.response?.status === 401 && !isAuthRequest) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api