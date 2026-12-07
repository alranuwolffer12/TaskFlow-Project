import { useState } from 'react'
import { STATUSES, PRIORITIES } from '../constants'

const inputClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200'

const labelClass = 'mb-1 block text-sm font-medium text-slate-700'

function FieldError({ messages }) {
  if (!messages) return null
  return <p className="mt-1 text-sm text-red-600">{messages[0]}</p>
}

export default function TaskForm({ task, projects, onSubmit, onCancel, saving, errors }) {
  // Isi awal: dari task yang diubah, atau nilai bawaan untuk task baru.
  const [form, setForm] = useState({
    project_id: task?.project_id ?? projects[0]?.id ?? '',
    title: task?.title ?? '',
    description: task?.description ?? '',
    priority: task?.priority ?? 'medium',
    status: task?.status ?? 'todo',
    due_date: task?.due_date ?? '',
  })

  // Satu fungsi untuk memperbarui satu field, dipakai semua input.
  function setField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    onSubmit({
      ...form,
      // Tanggal kosong dikirim sebagai null agar sesuai aturan "nullable" di backend.
      due_date: form.due_date || null,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="task-title" className={labelClass}>
          Judul Tugas
        </label>
        <input
          id="task-title"
          type="text"
          value={form.title}
          onChange={(e) => setField('title', e.target.value)}
          className={inputClass}
        />
        <FieldError messages={errors?.title} />
      </div>

      <div>
        <label htmlFor="task-project" className={labelClass}>
          Project
        </label>
        <select
          id="task-project"
          value={form.project_id}
          onChange={(e) => setField('project_id', e.target.value)}
          className={inputClass}
        >
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
        <FieldError messages={errors?.project_id} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="task-priority" className={labelClass}>
            Prioritas
          </label>
          <select
            id="task-priority"
            value={form.priority}
            onChange={(e) => setField('priority', e.target.value)}
            className={inputClass}
          >
            {PRIORITIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <FieldError messages={errors?.priority} />
        </div>

        <div>
          <label htmlFor="task-status" className={labelClass}>
            Status
          </label>
          <select
            id="task-status"
            value={form.status}
            onChange={(e) => setField('status', e.target.value)}
            className={inputClass}
          >
            {STATUSES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <FieldError messages={errors?.status} />
        </div>
      </div>

      <div>
        <label htmlFor="task-due" className={labelClass}>
          Deadline (opsional)
        </label>
        <input
          id="task-due"
          type="date"
          value={form.due_date}
          onChange={(e) => setField('due_date', e.target.value)}
          className={inputClass}
        />
        <FieldError messages={errors?.due_date} />
      </div>

      <div>
        <label htmlFor="task-description" className={labelClass}>
          Deskripsi (opsional)
        </label>
        <textarea
          id="task-description"
          rows="3"
          value={form.description}
          onChange={(e) => setField('description', e.target.value)}
          className={inputClass}
        />
        <FieldError messages={errors?.description} />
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