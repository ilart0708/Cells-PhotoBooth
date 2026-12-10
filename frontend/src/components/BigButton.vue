<script setup>
// Large touch target (min 56 px) for booth screens.
defineProps({
  type: { type: String, default: 'button' },
  disabled: { type: Boolean, default: false },
})
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    class="min-h-14 min-w-14 rounded-2xl bg-emerald-500 px-8 py-4 text-2xl font-semibold text-slate-950 transition hover:bg-emerald-400 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
  >
    <slot />
  </button>
</template>
