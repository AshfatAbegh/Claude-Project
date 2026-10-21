<script setup>
defineProps({
  name: {
    type: String,
    required: true,
  },
  calories: {
    type: Number,
    required: true,
  },
  subtitle: {
    type: String,
    default: '',
  },
  deletable: {
    type: Boolean,
    default: false,
  },
})

defineEmits(['click', 'delete'])
</script>

<template>
  <div
    class="flex items-center justify-between border-b border-[var(--color-border)] py-3 last:border-none"
    @click="$emit('click')"
  >
    <div>
      <p class="font-medium">{{ name }}</p>
      <p v-if="subtitle" class="text-xs text-[var(--color-text-muted)]">{{ subtitle }}</p>
    </div>
    <div class="flex items-center gap-3">
      <span class="text-sm font-semibold">{{ calories }} cal</span>
      <button
        v-if="deletable"
        class="text-[var(--color-danger)]"
        aria-label="Delete"
        @click.stop="$emit('delete')"
      >
        &times;
      </button>
    </div>
  </div>
</template>
