<script setup>
import { reactive, watch } from 'vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseButton from '@/components/base/BaseButton.vue'

const props = defineProps({
  initialValue: {
    type: Object,
    default: () => ({
      name: '',
      caloriesPerServing: null,
      proteinPerServing: null,
      carbsPerServing: null,
      fatPerServing: null,
      servingUnit: '',
    }),
  },
  submitLabel: {
    type: String,
    default: 'Save',
  },
})

const emit = defineEmits(['submit'])

const form = reactive({ ...props.initialValue })

watch(
  () => props.initialValue,
  (value) => Object.assign(form, value),
)

function handleSubmit() {
  emit('submit', { ...form })
}
</script>

<template>
  <form class="flex flex-col gap-3" @submit.prevent="handleSubmit">
    <BaseInput
      v-model="form.name"
      label="Food name"
      placeholder="e.g. Grilled chicken breast"
      required
    />
    <div class="grid grid-cols-2 gap-3">
      <BaseInput
        v-model="form.caloriesPerServing"
        type="number"
        min="0"
        label="Calories / serving"
        required
      />
      <BaseInput
        v-model="form.servingUnit"
        label="Serving unit"
        placeholder="e.g. 100g, slice, cup"
        required
      />
    </div>
    <div class="grid grid-cols-3 gap-3">
      <BaseInput
        v-model="form.proteinPerServing"
        type="number"
        min="0"
        step="0.1"
        label="Protein (g)"
        required
      />
      <BaseInput
        v-model="form.carbsPerServing"
        type="number"
        min="0"
        step="0.1"
        label="Carbs (g)"
        required
      />
      <BaseInput
        v-model="form.fatPerServing"
        type="number"
        min="0"
        step="0.1"
        label="Fat (g)"
        required
      />
    </div>
    <BaseButton type="submit" full-width>{{ submitLabel }}</BaseButton>
  </form>
</template>
