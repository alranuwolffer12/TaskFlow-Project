import { createContext, useContext, useState } from 'react'
import { loginUser, registerUser, logoutUser } from '../services/authService'

const AuthContext = createContext(null)

// Membaca user yang tersimpan di browser (jika ada).
function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('user'))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)
  const [token, setToken] = useState(() => localStorage.getItem('token'))

  // Menyimpan hasil login/register ke browser dan ke state.
  function saveSession(data) {
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    setToken(data.token)
    setUser(data.user)
  }

  function clearSession() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }

  async function login(payload) {
    saveSession(await loginUser(payload))
  }

  async function register(payload) {
    saveSession(await registerUser(payload))
  }

  async function logout() {
    try {
      await logoutUser()
    } catch {
      // Jika gagal (misalnya token sudah tidak berlaku), tetap keluarkan pengguna.
    }
    clearSession()
  }

  const value = { user, token, isLoggedIn: Boolean(token), login, register, logout }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Custom hook: cara singkat mengambil data auth di component mana pun.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}