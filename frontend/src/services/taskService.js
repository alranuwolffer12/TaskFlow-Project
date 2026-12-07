import api from './api'

// filters berisi pilihan filter opsional, misalnya { status: 'todo', project_id: 2 }.
export async function getTasks(filters = {}) {
  const response = await api.get('/tasks', { params: filters })
  return response.data.data
}

export async function createTask(payload) {
  const response = await api.post('/tasks', payload)
  return response.data.data
}

export async function updateTask(id, payload) {
  const response = await api.put(`/tasks/${id}`, payload)
  return response.data.data
}

export async function deleteTask(id) {
  await api.delete(`/tasks/${id}`)
}