import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import { getTasks } from '../services/taskService'
import { STATUSES, PRIORITIES, STATUS_STYLES, PRIORITY_STYLES, labelOf } from '../constants'

// Mengubah "2026-12-31" menjadi "31 Des 2026".
function formatDate(value) {
  if (!value) return '-'
  return new Date(`${value}T00:00:00`).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function Dashboard() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Dijalankan sekali saat halaman pertama tampil.
  useEffect(() => {
    getTasks()
      .then((data) => setTasks(data))
      .catch(() => setError('Gagal memuat data dashboard. Periksa koneksi ke backend.'))
      .finally(() => setLoading(false))
  }, [])

  // Data turunan: dihitung dari daftar tasks, tidak disimpan sebagai state.
  const total = tasks.length
  const inProgress = tasks.filter((task) => task.status === 'in_progress').length
  const completed = tasks.filter((task) => task.status === 'completed').length
  const latestTasks = tasks.slice(0, 5)

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Ringkasan tugas kamu." />

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Tugas" value={loading ? '-' : total} />
        <StatCard label="Sedang Dikerjakan" value={loading ? '-' : inProgress} />
        <StatCard label="Selesai" value={loading ? '-' : completed} />
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-slate-900">Tugas Terbaru</h2>
          <Link to="/tasks" className="text-sm font-medium text-indigo-600 hover:underline">
            Lihat semua
          </Link>
        </div>

        {loading ? (
          <p className="px-5 py-4 text-sm text-slate-500">Memuat...</p>
        ) : latestTasks.length === 0 ? (
          <p className="px-5 py-6 text-center text-sm text-slate-500">
            Belum ada tugas. Buat project lalu tambahkan tugas pertamamu.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {latestTasks.map((task) => (
              <li
                key={task.id}
                className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-900">{task.title}</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {task.project?.name} &middot; Deadline: {formatDate(task.due_date)}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[task.status]}`}
                  >
                    {labelOf(STATUSES, task.status)}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${PRIORITY_STYLES[task.priority]}`}
                  >
                    {labelOf(PRIORITIES, task.priority)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}