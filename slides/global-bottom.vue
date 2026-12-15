<script setup lang="ts">
import { useNav } from '@slidev/client'

const { currentPage, total } = useNav()
</script>

<template>
  <footer
    v-if="currentPage > 1 && currentPage < total"
    class="fixed bottom-4 right-6 z-50 text-xs font-mono text-stone-400 pointer-events-none select-none"
  >
    {{ currentPage - 1 }}/{{ total - 2 }}
  </footer>
</template>
