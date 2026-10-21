<script setup>
import { computed } from 'vue'
import BaseInput from '@/components/base/BaseInput.vue'
import { cmToFeetInches, feetInchesToCm } from '@/utils/units'

const props = defineProps({
  heightCm: {
    type: Number,
    default: null,
  },
  unit: {
    type: String,
    default: 'cm',
    validator: (value) => ['cm', 'ftin'].includes(value),
  },
})

const emit = defineEmits(['update:heightCm', 'update:unit'])

const feetInches = computed(() =>
  props.heightCm ? cmToFeetInches(props.heightCm) : { feet: '', inches: '' },
)

function updateCm(value) {
  emit('update:heightCm', Number(value))
}

function updateFeet(value) {
  emit('update:heightCm', Math.round(feetInchesToCm(value, feetInches.value.inches || 0)))
}

function updateInches(value) {
  emit('update:heightCm', Math.round(feetInchesToCm(feetInches.value.feet || 0, value)))
}
</script>

<template>
  <div>
    <div class="mb-1 flex items-center justify-between">
      <span class="block text-sm font-medium text-[var(--color-text)]">Height</span>
      <div class="flex gap-1 text-xs">
        <button
          type="button"
          class="rounded px-2 py-0.5"
          :class="
            unit === 'cm' ? 'bg-[var(--color-primary)] text-white' : 'bg-[var(--color-border)]'
          "
          @click="$emit('update:unit', 'cm')"
        >
          cm
        </button>
        <button
          type="button"
          class="rounded px-2 py-0.5"
          :class="
            unit === 'ftin' ? 'bg-[var(--color-primary)] text-white' : 'bg-[var(--color-border)]'
          "
          @click="$emit('update:unit', 'ftin')"
        >
          ft/in
        </button>
      </div>
    </div>

    <BaseInput
      v-if="unit === 'cm'"
      :model-value="heightCm"
      type="number"
      min="0"
      placeholder="cm"
      required
      @update:model-value="updateCm"
    />
    <div v-else class="grid grid-cols-2 gap-3">
      <BaseInput
        :model-value="feetInches.feet"
        type="number"
        min="0"
        placeholder="feet"
        required
        @update:model-value="updateFeet"
      />
      <BaseInput
        :model-value="feetInches.inches"
        type="number"
        min="0"
        placeholder="inches"
        required
        @update:model-value="updateInches"
      />
    </div>
  </div>
</template>
