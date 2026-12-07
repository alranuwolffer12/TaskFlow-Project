import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const inputClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200'

const labelClass = 'mb-1 block text-sm font-medium text-slate-700'

function FieldError({ messages }) {
  if (!messages) return null
  return <p className="mt-1 text-sm text-red-600">{messages[0]}</p>
}

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  function setField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setErrors({})
    setMessage('')

    try {
      await register(form)
      navigate('/', { replace: true })
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors)
      } else {
        setMessage('Tidak dapat terhubung ke server. Coba lagi.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2 className="mb-6 text-xl font-semibold text-slate-900">Buat akun baru</h2>

      {message && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className={labelClass}>
            Nama
          </label>
          <input
            id="name"
            type="text"
            placeholder="Nama lengkap"
            value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            className={inputClass}
          />
          <FieldError messages={errors.name} />
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="nama@email.com"
            value={form.email}
            onChange={(e) => setField('email', e.target.value)}
            className={inputClass}
          />
          <FieldError messages={errors.email} />
        </div>

        <div>
          <label htmlFor="password" className={labelClass}>
            Password
          </label>
          <input
            id="password"
            type="password"
            placeholder="Minimal 8 karakter"
            value={form.password}
            onChange={(e) => setField('password', e.target.value)}
            className={inputClass}
          />
          <FieldError messages={errors.password} />
        </div>

        <div>
          <label htmlFor="password_confirmation" className={labelClass}>
            Konfirmasi Password
          </label>
          <input
            id="password_confirmation"
            type="password"
            placeholder="Ulangi password"
            value={form.password_confirmation}
            onChange={(e) => setField('password_confirmation', e.target.value)}
            className={inputClass}
          />
          <FieldError messages={errors.password_confirmation} />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading ? 'Memproses...' : 'Daftar'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Sudah punya akun?{' '}
        <Link to="/login" className="font-medium text-indigo-600 hover:underline">
          Login
        </Link>
      </p>
    </div>
  )
}