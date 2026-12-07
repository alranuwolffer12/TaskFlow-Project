import api from './api'

// Setiap fungsi mengembalikan data langsung (sudah dibuka dari kunci "data").

export async function getProjects() {
  const response = await api.get('/projects')
  return response.data.data
}

export async function createProject(payload) {
  const response = await api.post('/projects', payload)
  return response.data.data
}

export async function updateProject(id, payload) {
  const response = await api.put(`/projects/${id}`, payload)
  return response.data.data
}

export async function deleteProject(id) {
  await api.delete(`/projects/${id}`)
}