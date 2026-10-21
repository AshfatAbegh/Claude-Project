<script setup>
import { computed } from 'vue'
import BaseInput from '@/components/base/BaseInput.vue'
import { kgToLb, lbToKg } from '@/utils/units'

const props = defineProps({
  weightKg: {
    type: Number,
    default: null,
  },
  unit: {
    type: String,
    default: 'lb',
    validator: (value) => ['kg', 'lb'].includes(value),
  },
  label: {
    type: String,
    default: 'Current weight',
  },
})

const emit = defineEmits(['update:weightKg', 'update:unit'])

const displayValue = computed(() => {
  if (!props.weightKg) return ''
  return Math.round((props.unit === 'lb' ? kgToLb(props.weightKg) : props.weightKg) * 10) / 10
})

function updateValue(value) {
  const numeric = Number(value)
  emit('update:weightKg', props.unit === 'lb' ? lbToKg(numeric) : numeric)
}
</script>

<template>
  <div>
    <div class="mb-1 flex items-center justify-between">
      <span class="block text-sm font-medium text-[var(--color-text)]">{{ label }}</span>
      <div class="flex gap-1 text-xs">
        <button
          type="button"
          class="rounded px-2 py-0.5"
          :class="
            unit === 'lb' ? 'bg-[var(--color-primary)] text-white' : 'bg-[var(--color-border)]'
          "
          @click="$emit('update:unit', 'lb')"
        >
          lb
        </button>
        <button
          type="button"
          class="rounded px-2 py-0.5"
          :class="
            unit === 'kg' ? 'bg-[var(--color-primary)] text-white' : 'bg-[var(--color-border)]'
          "
          @click="$emit('update:unit', 'kg')"
        >
          kg
        </button>
      </div>
    </div>
    <BaseInput
      :model-value="displayValue"
      type="number"
      min="0"
      step="0.1"
      required
      @update:model-value="updateValue"
    />
  </div>
</template>
