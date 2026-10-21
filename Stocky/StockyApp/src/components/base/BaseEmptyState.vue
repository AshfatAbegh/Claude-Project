<script setup>
defineProps({
  message: {
    type: String,
    required: true,
  },
})
</script>

<template>
  <p class="py-6 text-center text-sm text-[var(--color-text-muted)]">{{ message }}</p>
</template>
