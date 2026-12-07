import { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import TaskForm from '../components/TaskForm'
import { getProjects } from '../services/projectService'
import { getTasks, createTask, updateTask, deleteTask } from '../services/taskService'
import {
  STATUSES,
  PRIORITIES,
  STATUS_STYLES,
  PRIORITY_STYLES,
  labelOf,
} from '../constants'

const selectClass =
  'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200'

// Mengubah "2026-12-31" menjadi "31 Des 2026".
function formatDate(value) {
  if (!value) return '-'
  return new Date(`${value}T00:00:00`).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function Tasks() {
  const [tasks, setTasks] = useState([])
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Pilihan filter. Nilai kosong berarti "semua".
  const [statusFilter, setStatusFilter] = useState('')
  const [projectFilter, setProjectFilter] = useState('')

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formErrors, setFormErrors] = useState({})

  // Mengambil task sesuai filter yang sedang dipilih.
  async function loadTasks() {
    try {
      const filters = {}
      if (statusFilter) filters.status = statusFilter
      if (projectFilter) filters.project_id = projectFilter

      setTasks(await getTasks(filters))
      setError('')
    } catch {
      setError('Gagal memuat tugas. Periksa token atau koneksi ke backend.')
    } finally {
      setLoading(false)
    }
  }

  // Daftar project dibutuhkan untuk dropdown (filter dan form). Cukup diambil sekali.
  useEffect(() => {
    getProjects()
      .then(setProjects)
      .catch(() => setError('Gagal memuat daftar project.'))
  }, [])

  // Setiap filter berubah, task diambil ulang.
  useEffect(() => {
    const filters = {}
    if (statusFilter) filters.status = statusFilter
    if (projectFilter) filters.project_id = projectFilter

    getTasks(filters)
      .then((data) => {
        setTasks(data)
        setError('')
      })
      .catch(() => setError('Gagal memuat tugas. Periksa token atau koneksi ke backend.'))
      .finally(() => setLoading(false))
  }, [statusFilter, projectFilter])

  function openCreate() {
    setEditing(null)
    setFormErrors({})
    setFormOpen(true)
  }

  function openEdit(task) {
    setEditing(task)
    setFormErrors({})
    setFormOpen(true)
  }

  function closeForm() {
    setFormOpen(false)
  }

  async function handleSubmit(payload) {
    setSaving(true)
    setFormErrors({})
    try {
      if (editing) {
        await updateTask(editing.id, payload)
      } else {
        await createTask(payload)
      }
      setFormOpen(false)
      await loadTasks()
    } catch (err) {
      if (err.response?.status === 422) {
        setFormErrors(err.response.data.errors)
      } else {
        setFormErrors({ title: ['Terjadi kesalahan. Coba lagi.'] })
      }
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(task) {
    if (!window.confirm(`Hapus tugas "${task.title}"?`)) return

    try {
      await deleteTask(task.id)
      await loadTasks()
    } catch {
      setError('Gagal menghapus tugas.')
    }
  }

  const noProjects = projects.length === 0

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <PageHeader title="My Tasks" subtitle="Semua tugas dari semua project." />
        <button
          type="button"
          onClick={openCreate}
          disabled={noProjects}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          + Tugas Baru
        </button>
      </div>

      {noProjects && !loading && (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Buat project terlebih dahulu di halaman Projects sebelum menambah tugas.
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Filter */}
      <div className="mb-4 flex flex-wrap gap-3">
        <select
          aria-label="Filter status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={selectClass}
        >
          <option value="">Semua status</option>
          {STATUSES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter project"
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className={selectClass}
        >
          <option value="">Semua project</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Memuat...</p>
      ) : tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Tidak ada tugas yang cocok.
        </div>
      ) : (
        <ul className="space-y-3">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-900">{task.title}</h3>
                  {task.description && (
                    <p className="mt-1 text-sm text-slate-500">{task.description}</p>
                  )}
                  <p className="mt-2 text-xs text-slate-400">
                    {task.project?.name} &middot; Deadline: {formatDate(task.due_date)}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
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
                </div>

                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(task)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Ubah
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(task)}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {formOpen && (
        <Modal title={editing ? 'Ubah Tugas' : 'Tugas Baru'} onClose={closeForm}>
          <TaskForm
            task={editing}
            projects={projects}
            onSubmit={handleSubmit}
            onCancel={closeForm}
            saving={saving}
            errors={formErrors}
          />
        </Modal>
      )}
    </div>
  )
}