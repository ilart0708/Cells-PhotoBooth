const BASE_URL = '/api/v1'

/** Error carrying the RFC 9457 ProblemDetail returned by the backend. */
export class ApiError extends Error {
  constructor(status, problem) {
    super(problem?.detail || problem?.title || `Request failed (${status})`)
    this.name = 'ApiError'
    this.status = status
    this.problem = problem
  }
}

/**
 * Minimal fetch wrapper. JSON in, JSON out; throws ApiError on non-2xx.
 * `token` is sent as a Bearer token (admin JWT or booth device token, added in M3).
 */
export async function request(path, { method = 'GET', body, token, signal } = {}) {
  const headers = { Accept: 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`

  let payload
  if (body instanceof FormData) {
    payload = body // browser sets the multipart boundary
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  const response = await fetch(`${BASE_URL}${path}`, { method, headers, body: payload, signal })

  if (response.status === 204) return null

  const isJson = response.headers.get('content-type')?.includes('json')
  const data = isJson ? await response.json() : null

  if (!response.ok) throw new ApiError(response.status, data)
  return data
}
