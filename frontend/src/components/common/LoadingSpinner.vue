<script setup lang="ts">
defineProps<{ size?: 'sm' | 'md' | 'lg'; text?: string }>()
</script>

<template>
  <div class="flex flex-col items-center justify-center">
    <div :class="['animate-spin rounded-full border-gray-200', size === 'lg' ? 'h-14 w-14 border-4' : size === 'sm' ? 'h-6 w-6 border-2' : 'h-10 w-10 border-3']" style="border-top-color: #6366f1; border-right-color: transparent" />
    <p v-if="text" class="mt-4 text-gray-500 text-sm animate-pulse">{{ text }}</p>
  </div>
</template>
