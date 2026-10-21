<script setup>
import { computed } from 'vue'
import { clampProgress } from '@/utils/macros'

const props = defineProps({
  label: {
    type: String,
    required: true,
  },
  consumed: {
    type: Number,
    required: true,
  },
  goal: {
    type: Number,
    required: true,
  },
  color: {
    type: String,
    default: 'var(--color-primary)',
  },
  unit: {
    type: String,
    default: 'g',
  },
})

const progress = computed(() => clampProgress(props.consumed, props.goal))
</script>

<template>
  <div>
    <div class="mb-1 flex justify-between text-xs text-[var(--color-text-muted)]">
      <span>{{ label }}</span>
      <span>{{ consumed }}/{{ goal }}{{ unit }}</span>
    </div>
    <div class="h-2 w-full overflow-hidden rounded-full bg-[var(--color-border)]">
      <div
        class="h-full rounded-full transition-all"
        :style="{ width: progress + '%', backgroundColor: color }"
      />
    </div>
  </div>
</template>
