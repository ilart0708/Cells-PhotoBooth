import { ref } from 'vue'
import { defineStore } from 'pinia'

/** Booth-wide settings. Values come from `GET /booth/config` once M3 is done. */
export const useSettingsStore = defineStore('settings', () => {
  const idleTimeoutSeconds = ref(60)
  const allowedTimers = ref([3, 5, 10])

  function applyConfig(config) {
    if (Number.isInteger(config?.idleTimeoutSeconds) && config.idleTimeoutSeconds > 0) {
      idleTimeoutSeconds.value = config.idleTimeoutSeconds
    }
    if (Array.isArray(config?.allowedTimers) && config.allowedTimers.length > 0) {
      allowedTimers.value = config.allowedTimers
    }
  }

  return { idleTimeoutSeconds, allowedTimers, applyConfig }
})
