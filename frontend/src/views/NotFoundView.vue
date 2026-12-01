<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <main class="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
    <h1 class="text-3xl font-semibold">Page not found</h1>
    <RouterLink :to="{ name: 'booth' }" class="text-emerald-400 underline">Back to the booth</RouterLink>
  </main>
</template>
