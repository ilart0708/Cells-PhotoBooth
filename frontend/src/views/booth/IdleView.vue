<script setup>
import BigButton from '@/components/BigButton.vue'

// M1 replaces this with the booth state machine (tap Start -> choose background -> ...).
function start() {
  // placeholder until the booth store exists
}
</script>

<template>
  <main class="flex min-h-dvh flex-col items-center justify-center gap-8 p-6 text-center">
    <h1 class="text-5xl font-bold tracking-tight sm:text-7xl">Photobooth</h1>
    <p class="text-xl text-slate-300">Tap to start</p>
    <BigButton @click="start">Start</BigButton>
  </main>
</template>
