<script setup>
defineProps({
  date: {
    type: String,
    required: true,
  },
  value: {
    type: Number,
    required: true,
  },
  unit: {
    type: String,
    required: true,
  },
  deltaFromPrevious: {
    type: Number,
    default: null,
  },
})

defineEmits(['edit', 'delete'])
</script>

<template>
  <div
    class="flex items-center justify-between border-b border-[var(--color-border)] py-3 last:border-none"
  >
    <div>
      <p class="font-medium">{{ date }}</p>
      <p v-if="deltaFromPrevious !== null" class="text-xs text-[var(--color-text-muted)]">
        {{ deltaFromPrevious > 0 ? '+' : '' }}{{ deltaFromPrevious }} {{ unit }} vs. previous
      </p>
    </div>
    <div class="flex items-center gap-3">
      <span class="font-semibold">{{ value }} {{ unit }}</span>
      <button class="text-sm text-[var(--color-text-muted)]" @click="$emit('edit')">Edit</button>
      <button class="text-[var(--color-danger)]" aria-label="Delete" @click="$emit('delete')">
        &times;
      </button>
    </div>
  </div>
</template>
