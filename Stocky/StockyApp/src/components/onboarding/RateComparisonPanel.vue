<script setup>
import { computed } from 'vue'
import { calculateRateComparison, weeklyRateLbToDisplayUnit } from '@/utils/calorieCalculator'

const props = defineProps({
  modelValue: {
    type: Number,
    required: true,
  },
  gender: {
    type: String,
    required: true,
  },
  weightKg: {
    type: Number,
    required: true,
  },
  heightCm: {
    type: Number,
    required: true,
  },
  age: {
    type: Number,
    required: true,
  },
  activityLevel: {
    type: String,
    required: true,
  },
  weightUnit: {
    type: String,
    default: 'lb',
  },
})

const emit = defineEmits(['update:modelValue'])

const canCalculate = computed(
  () => props.weightKg > 0 && props.heightCm > 0 && props.age > 0 && props.activityLevel,
)

const rateOptions = computed(() => {
  if (!canCalculate.value) return []
  return calculateRateComparison({
    gender: props.gender,
    weightKg: props.weightKg,
    heightCm: props.heightCm,
    age: props.age,
    activityLevel: props.activityLevel,
  })
})

function displayLabel(weeklyRateLb) {
  if (weeklyRateLb === 0) return 'Maintain weight'
  const direction = weeklyRateLb > 0 ? 'Lose' : 'Gain'
  const value = weeklyRateLbToDisplayUnit(Math.abs(weeklyRateLb), props.weightUnit)
  return `${direction} ${value} ${props.weightUnit}/week`
}
</script>

<template>
  <div
    class="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg)] p-3"
  >
    <p class="mb-2 text-sm font-semibold">Compare rates</p>
    <p v-if="!canCalculate" class="text-xs text-[var(--color-text-muted)]">
      Fill in your details above to compare calorie targets.
    </p>
    <div v-else class="flex flex-col gap-2">
      <button
        v-for="option in rateOptions"
        :key="option.id"
        type="button"
        class="flex items-center justify-between rounded-[var(--radius-md)] border px-3 py-2 text-left text-sm"
        :class="
          modelValue === option.weeklyRateLb
            ? 'border-[var(--color-primary)] bg-[var(--color-surface)]'
            : 'border-[var(--color-border)] bg-[var(--color-surface)]'
        "
        @click="emit('update:modelValue', option.weeklyRateLb)"
      >
        <span>{{ displayLabel(option.weeklyRateLb) }}</span>
        <span class="font-semibold">{{ option.calories }} cal</span>
      </button>
    </div>
  </div>
</template>
