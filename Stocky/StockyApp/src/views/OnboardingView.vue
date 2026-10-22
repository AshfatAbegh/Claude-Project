<script setup>
import { reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useWeightStore } from '@/stores/weight'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseSelect from '@/components/base/BaseSelect.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import HeightInput from '@/components/onboarding/HeightInput.vue'
import WeightInput from '@/components/onboarding/WeightInput.vue'
import RateComparisonPanel from '@/components/onboarding/RateComparisonPanel.vue'
import {
  ACTIVITY_LEVELS,
  calculateGoalCalories,
  calculateMacroGoals,
} from '@/utils/calorieCalculator'
import { kgToLb } from '@/utils/units'
import { todayKey } from '@/utils/date'

const authStore = useAuthStore()
const weightStore = useWeightStore()
const router = useRouter()

const form = reactive({
  gender: 'female',
  age: null,
  heightCm: null,
  heightUnit: 'ftin',
  weightKg: null,
  weightUnit: 'lb',
  activityLevel: 'light',
  weeklyRateLb: 0,
})

const genderOptions = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
]

const activityOptions = ACTIVITY_LEVELS.map((level) => ({
  value: level.id,
  label: `${level.label} — ${level.description}`,
}))

const canCalculate = computed(
  () => form.weightKg > 0 && form.heightCm > 0 && form.age > 0 && form.activityLevel,
)

const dailyCalorieGoal = computed(() => {
  if (!canCalculate.value) return 0
  return calculateGoalCalories({
    gender: form.gender,
    weightKg: form.weightKg,
    heightCm: form.heightCm,
    age: Number(form.age),
    activityLevel: form.activityLevel,
    weeklyRateLb: form.weeklyRateLb,
  })
})

const macroGoals = computed(() => calculateMacroGoals(dailyCalorieGoal.value))

async function handleSubmit() {
  await authStore.completeOnboarding({
    gender: form.gender,
    age: Number(form.age),
    heightCm: form.heightCm,
    activityLevel: form.activityLevel,
    weeklyRateLb: form.weeklyRateLb,
    dailyCalorieGoal: dailyCalorieGoal.value,
    macroGoals: macroGoals.value,
    weightUnit: form.weightUnit,
  })

  const displayWeight =
    form.weightUnit === 'lb'
      ? Math.round(kgToLb(form.weightKg) * 10) / 10
      : Math.round(form.weightKg * 10) / 10

  await weightStore.addEntry({
    date: todayKey(),
    value: displayWeight,
    unit: form.weightUnit,
  })

  router.push('/')
}
</script>

<template>
  <div class="mx-auto max-w-md p-4">
    <h1 class="mb-1 text-2xl font-bold">Set your goals</h1>
    <p class="mb-6 text-sm text-[var(--color-text-muted)]">
      We'll calculate your daily calorie target from these details. You can change everything later
      in Settings.
    </p>

    <form class="flex flex-col gap-4" @submit.prevent="handleSubmit">
      <BaseSelect v-model="form.gender" label="Gender" :options="genderOptions" />
      <BaseInput v-model="form.age" type="number" min="0" label="Age" required />

      <HeightInput v-model:height-cm="form.heightCm" v-model:unit="form.heightUnit" />
      <WeightInput v-model:weight-kg="form.weightKg" v-model:unit="form.weightUnit" />

      <BaseSelect v-model="form.activityLevel" label="Activity level" :options="activityOptions" />

      <RateComparisonPanel
        v-model="form.weeklyRateLb"
        :gender="form.gender"
        :weight-kg="form.weightKg"
        :height-cm="form.heightCm"
        :age="Number(form.age)"
        :activity-level="form.activityLevel"
        :weight-unit="form.weightUnit"
      />

      <div
        v-if="canCalculate"
        class="rounded-[var(--radius-lg)] border border-[var(--color-primary)] bg-[var(--color-surface)] p-3 text-center"
      >
        <p class="text-xs text-[var(--color-text-muted)]">Your daily calorie goal</p>
        <p class="text-3xl font-bold text-[var(--color-primary)]">{{ dailyCalorieGoal }}</p>
        <p class="text-xs text-[var(--color-text-muted)]">
          Protein {{ macroGoals.proteinG }}g · Carbs {{ macroGoals.carbsG }}g · Fat
          {{ macroGoals.fatG }}g
        </p>
      </div>

      <BaseButton type="submit" full-width :disabled="!canCalculate">Finish setup</BaseButton>
    </form>
  </div>
</template>
