<script setup>
defineProps({
  title: {
    type: String,
    default: '',
  },
})

defineEmits(['close'])
</script>

<template>
  <Teleport to="body">
    <div class="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center">
      <div
        class="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-[var(--radius-lg)] bg-[var(--color-surface)] p-4 sm:rounded-[var(--radius-lg)]"
      >
        <div class="mb-3 flex items-center justify-between">
          <h2 class="text-lg font-semibold">{{ title }}</h2>
          <button
            class="text-xl text-[var(--color-text-muted)]"
            aria-label="Close"
            @click="$emit('close')"
          >
            &times;
          </button>
        </div>
        <slot />
      </div>
    </div>
  </Teleport>
</template>
