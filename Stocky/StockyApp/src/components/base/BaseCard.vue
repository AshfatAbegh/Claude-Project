<script setup>
defineProps({
  padded: {
    type: Boolean,
    default: true,
  },
})
</script>

<template>
  <div
    class="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)]"
    :class="padded ? 'p-4' : ''"
  >
    <slot />
  </div>
</template>
