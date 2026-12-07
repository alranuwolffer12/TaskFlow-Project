import { useState } from 'react'

const inputClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200'

export default function ProjectForm({ project, onSubmit, onCancel, saving, errors }) {
  // Jika sedang mengubah, isi awal diambil dari project yang ada.
  const [name, setName] = useState(project?.name ?? '')
  const [description, setDescription] = useState(project?.description ?? '')

  function handleSubmit(event) {
    event.preventDefault() // mencegah browser memuat ulang halaman
    onSubmit({ name, description })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="project-name" className="mb-1 block text-sm font-medium text-slate-700">
          Nama Project
        </label>
        <input
          id="project-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
        />
        {errors?.name && <p className="mt-1 text-sm text-red-600">{errors.name[0]}</p>}
      </div>

      <div>
        <label
          htmlFor="project-description"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Deskripsi (opsional)
        </label>
        <textarea
          id="project-description"
          rows="3"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={inputClass}
        />
        {errors?.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description[0]}</p>
        )}
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {saving ? 'Menyimpan...' : 'Simpan'}
        </button>
      </div>
    </form>
  )
}