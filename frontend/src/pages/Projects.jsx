import { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import ProjectForm from '../components/ProjectForm'
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from '../services/projectService'

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // formOpen: apakah modal tampil. editing: project yang sedang diubah (null = tambah baru).
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formErrors, setFormErrors] = useState({})

  // Fungsi ini dipakai setelah tambah/ubah/hapus untuk memuat ulang daftar.
  async function loadProjects() {
    try {
      setProjects(await getProjects())
      setError('')
    } catch {
      setError('Gagal memuat project. Periksa token atau koneksi ke backend.')
    } finally {
      setLoading(false)
    }
  }

  // Dijalankan sekali saat halaman pertama tampil.
  // setState dipanggil di dalam .then(), yaitu setelah data datang dari backend.
  useEffect(() => {
    getProjects()
      .then((data) => setProjects(data))
      .catch(() => setError('Gagal memuat project. Periksa token atau koneksi ke backend.'))
      .finally(() => setLoading(false))
  }, [])

  function openCreate() {
    setEditing(null)
    setFormErrors({})
    setFormOpen(true)
  }

  function openEdit(project) {
    setEditing(project)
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
        await updateProject(editing.id, payload)
      } else {
        await createProject(payload)
      }
      setFormOpen(false)
      await loadProjects()
    } catch (err) {
      if (err.response?.status === 422) {
        setFormErrors(err.response.data.errors)
      } else {
        setFormErrors({ name: ['Terjadi kesalahan. Coba lagi.'] })
      }
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(project) {
    const yakin = window.confirm(
      `Hapus project "${project.name}"? Semua tugas di dalamnya ikut terhapus.`
    )
    if (!yakin) return

    try {
      await deleteProject(project.id)
      await loadProjects()
    } catch {
      setError('Gagal menghapus project.')
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <PageHeader title="Projects" subtitle="Kelola semua project kamu." />
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          + Project Baru
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Memuat...</p>
      ) : projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Belum ada project. Klik "+ Project Baru" untuk membuat yang pertama.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <div
              key={project.id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <h3 className="font-semibold text-slate-900">{project.name}</h3>
              <p className="mt-1 flex-1 text-sm text-slate-500">
                {project.description || 'Tanpa deskripsi.'}
              </p>
              <p className="mt-3 text-xs font-medium text-slate-400">
                {project.tasks_count} tugas
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(project)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Ubah
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(project)}
                  className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {formOpen && (
        <Modal title={editing ? 'Ubah Project' : 'Project Baru'} onClose={closeForm}>
          <ProjectForm
            project={editing}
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