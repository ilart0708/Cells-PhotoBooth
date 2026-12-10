import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

import { useSettingsStore } from './settings'

describe('settings store', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('has the default timers and idle timeout', () => {
    const settings = useSettingsStore()
    expect(settings.allowedTimers).toEqual([3, 5, 10])
    expect(settings.idleTimeoutSeconds).toBe(60)
  })

  it('applies a valid config and ignores invalid values', () => {
    const settings = useSettingsStore()
    settings.applyConfig({ idleTimeoutSeconds: 30, allowedTimers: [5, 10] })
    expect(settings.idleTimeoutSeconds).toBe(30)
    expect(settings.allowedTimers).toEqual([5, 10])

    settings.applyConfig({ idleTimeoutSeconds: -1, allowedTimers: [] })
    expect(settings.idleTimeoutSeconds).toBe(30)
    expect(settings.allowedTimers).toEqual([5, 10])
  })
})
