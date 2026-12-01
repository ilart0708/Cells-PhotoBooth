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
    // A Response body can be read only once, so build a fresh one per call.
    vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(
        jsonResponse(404, { title: 'Resource not found', detail: 'Event with id 7 was not found' }),
      ),
    )

    const error = await request('/events/7').catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      name: 'ApiError',
      status: 404,
      message: 'Event with id 7 was not found',
    })
  })
})
