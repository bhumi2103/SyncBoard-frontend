// Tiny fetch wrapper around the syncBoard backend.
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '')

const TOKEN_KEY = 'syncboard_token'

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}
export const setToken = (token) => {
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch {
    /* storage unavailable */
  }
}
export const clearToken = () => {
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* storage unavailable */
  }
}

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

async function request(path, { method = 'GET', body } = {}) {
  const token = getToken()
  let res
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError("Can't reach the server. Is the backend running?", 0)
  }

  let data = null
  try {
    data = await res.json()
  } catch {
    
  }
  if (!res.ok) throw new ApiError(data?.error || `Request failed (${res.status})`, res.status, data)
  return data
}

export const api = {
  sendOtp: (payload) => request('/auth/send-otp', { method: 'POST', body: payload }),
  verifyOtp: (payload) => request('/auth/verify-otp', { method: 'POST', body: payload }),
  me: () => request('/auth/me'),
  createRoom: (name) => request('/rooms', { method: 'POST', body: { name } }),
  getRoom: (code) => request(`/rooms/${encodeURIComponent(code)}`),
}
