const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const handleResponse = async (response) => {
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const message = data?.message || 'Request failed'
    const error = new Error(message)
    error.data = data
    throw error
  }
  return data
}

const chatApiGet = async (path) => {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  })
  return handleResponse(response)
}

const chatApiPost = async (path, body) => {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body || {}),
  })
  return handleResponse(response)
}

const chatApiUpload = async (path, formData) => {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  })
  return handleResponse(response)
}

const chatApiPut = async (path, body) => {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body || {}),
  })
  return handleResponse(response)
}

export { chatApiGet, chatApiPost, chatApiPut, chatApiUpload }
