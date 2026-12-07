import api from './api'

export async function registerUser(payload) {
  const response = await api.post('/register', payload)
  return response.data // berisi { user, token }
}

export async function loginUser(payload) {
  const response = await api.post('/login', payload)
  return response.data // berisi { user, token }
}

export async function logoutUser() {
  await api.post('/logout')
}