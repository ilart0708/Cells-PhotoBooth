import { afterEach, describe, expect, it, vi } from 'vitest'

import { ApiError, request } from './http'

function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/problem+json' },
  })
}

describe('request', () => {
  afterEach(() => vi.restoreAllMocks())

  it('returns parsed JSON on success', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(200, { ok: true }))
    await expect(request('/booth/config')).resolves.toEqual({ ok: true })
  })

  it('throws ApiError carrying the ProblemDetail on failure', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse(404, { title: 'Resource not found', detail: 'Event with id 7 was not found' }),
    )
    await expect(request('/events/7')).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
      message: 'Event with id 7 was not found',
    })
    await expect(request('/events/7')).rejects.toBeInstanceOf(ApiError)
  })
})
