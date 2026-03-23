const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export async function getMe() {
  try {
    const res = await fetch(`${BASE}/api/auth/me`, { credentials: 'include' })
    if (res.status === 401) return null
    if (!res.ok) throw new Error('Failed to fetch user')
    return res.json()
  } catch {
    return null
  }
}

export function loginWithGoogle() {
  window.location.href = `${BASE}/api/auth/google`
}

export async function logout() {
  await fetch(`${BASE}/api/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  })
  window.location.reload()
}
