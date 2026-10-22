<script setup>
import { reactive, ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import BaseCard from '@/components/base/BaseCard.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseSelect from '@/components/base/BaseSelect.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseModal from '@/components/base/BaseModal.vue'
import BaseEmptyState from '@/components/base/BaseEmptyState.vue'
import HeightInput from '@/components/onboarding/HeightInput.vue'
import WeightInput from '@/components/onboarding/WeightInput.vue'
import RateComparisonPanel from '@/components/onboarding/RateComparisonPanel.vue'
import WeightListItem from '@/components/weight/WeightListItem.vue'
import { useAuthStore } from '@/stores/auth'
import { useWeightStore } from '@/stores/weight'
import { useThemeStore } from '@/stores/theme'
import {
  ACTIVITY_LEVELS,
  calculateGoalCalories,
  calculateMacroGoals,
} from '@/utils/calorieCalculator'
import { todayKey } from '@/utils/date'

const authStore = useAuthStore()
const weightStore = useWeightStore()
const themeStore = useThemeStore()
const router = useRouter()

const themeOptions = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
]

onMounted(() => {
  if (!weightStore.isLoaded) weightStore.fetchEntries()
})

function buildFormFromProfile(profile) {
  return {
    gender: profile?.gender || 'female',
    age: profile?.age || null,
    heightCm: profile?.heightCm || null,
    heightUnit: 'ftin',
    weightUnit: profile?.weightUnit || 'lb',
    activityLevel: profile?.activityLevel || 'light',
    weeklyRateLb: profile?.weeklyRateLb || 0,
    currentWeightKg: null,
  }
}

const form = reactive(buildFormFromProfile(authStore.profile))

watch(
  () => authStore.profile,
  (profile) => Object.assign(form, buildFormFromProfile(profile)),
)

const genderOptions = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
]

const activityOptions = ACTIVITY_LEVELS.map((level) => ({
  value: level.id,
  label: `${level.label} — ${level.description}`,
}))

const canRecalculate = computed(
  () => form.currentWeightKg > 0 && form.heightCm > 0 && form.age > 0 && form.activityLevel,
)

const recalculatedCalorieGoal = computed(() => {
  if (!canRecalculate.value) return authStore.profile?.dailyCalorieGoal || 0
  return calculateGoalCalories({
    gender: form.gender,
    weightKg: form.currentWeightKg,
    heightCm: form.heightCm,
    age: Number(form.age),
    activityLevel: form.activityLevel,
    weeklyRateLb: form.weeklyRateLb,
  })
})

const recalculatedMacroGoals = computed(() => calculateMacroGoals(recalculatedCalorieGoal.value))

async function handleSave() {
  await authStore.saveProfile({
    gender: form.gender,
    age: Number(form.age),
    heightCm: form.heightCm,
    activityLevel: form.activityLevel,
    weeklyRateLb: form.weeklyRateLb,
    weightUnit: form.weightUnit,
    dailyCalorieGoal: recalculatedCalorieGoal.value,
    macroGoals: recalculatedMacroGoals.value,
  })
}

async function handleLogout() {
  await authStore.logout()
  router.push('/login')
}

// Weight tracking
const weightUnit = computed(() => authStore.profile?.weightUnit || 'lb')
const isWeightModalOpen = ref(false)
const editingWeightEntry = ref(null)
const weightEntryForm = reactive({ date: todayKey(), value: '' })

const weightEntriesWithDelta = computed(() =>
  weightStore.entries.map((entry, index) => {
    const previous = weightStore.entries[index + 1]
    return {
      ...entry,
      delta: previous ? Math.round((entry.value - previous.value) * 10) / 10 : null,
    }
  }),
)

function openAddWeight() {
  weightEntryForm.date = todayKey()
  weightEntryForm.value = ''
  editingWeightEntry.value = null
  isWeightModalOpen.value = true
}

function openEditWeight(entry) {
  editingWeightEntry.value = entry
  weightEntryForm.date = entry.date
  weightEntryForm.value = entry.value
  isWeightModalOpen.value = true
}

function closeWeightModal() {
  isWeightModalOpen.value = false
  editingWeightEntry.value = null
}

async function handleWeightSubmit() {
  const payload = {
    date: weightEntryForm.date,
    value: Number(weightEntryForm.value),
    unit: weightUnit.value,
  }
  if (editingWeightEntry.value) {
    await weightStore.editEntry(editingWeightEntry.value.id, payload)
  } else {
    await weightStore.addEntry(payload)
  }
  closeWeightModal()
}

function handleDeleteWeight(entry) {
  weightStore.removeEntry(entry.id)
}
</script>

<template>
  <div class="mx-auto max-w-md p-4">
    <h1 class="mb-4 text-xl font-bold">Settings</h1>

    <BaseCard class="mb-4">
      <h2 class="mb-3 font-semibold">Appearance</h2>
      <BaseSelect
        :model-value="themeStore.mode"
        label="Theme"
        :options="themeOptions"
        @update:model-value="themeStore.setMode"
      />
    </BaseCard>

    <BaseCard class="mb-4">
      <h2 class="mb-3 font-semibold">Current goal</h2>
      <p class="text-3xl font-bold text-[var(--color-primary)]">
        {{ authStore.profile?.dailyCalorieGoal || 0 }}
      </p>
      <p class="text-xs text-[var(--color-text-muted)]">
        Protein {{ authStore.profile?.macroGoals?.proteinG }}g · Carbs
        {{ authStore.profile?.macroGoals?.carbsG }}g · Fat
        {{ authStore.profile?.macroGoals?.fatG }}g
      </p>
    </BaseCard>

    <BaseCard class="mb-4">
      <div class="mb-3 flex items-center justify-between">
        <h2 class="font-semibold">Weight</h2>
        <BaseButton @click="openAddWeight">+ Log weight</BaseButton>
      </div>
      <BaseEmptyState v-if="weightEntriesWithDelta.length === 0" message="No weight entries yet." />
      <WeightListItem
        v-for="entry in weightEntriesWithDelta"
        :key="entry.id"
        :date="entry.date"
        :value="entry.value"
        :unit="entry.unit"
        :delta-from-previous="entry.delta"
        @edit="openEditWeight(entry)"
        @delete="handleDeleteWeight(entry)"
      />
    </BaseCard>

    <BaseCard class="mb-4">
      <h2 class="mb-3 font-semibold">Recalculate goal</h2>
      <form class="flex flex-col gap-4" @submit.prevent="handleSave">
        <BaseSelect v-model="form.gender" label="Gender" :options="genderOptions" />
        <BaseInput v-model="form.age" type="number" min="0" label="Age" required />

        <HeightInput v-model:height-cm="form.heightCm" v-model:unit="form.heightUnit" />
        <WeightInput
          v-model:weight-kg="form.currentWeightKg"
          v-model:unit="form.weightUnit"
          label="Current weight (for recalculation)"
        />

        <BaseSelect
          v-model="form.activityLevel"
          label="Activity level"
          :options="activityOptions"
        />

        <RateComparisonPanel
          v-model="form.weeklyRateLb"
          :gender="form.gender"
          :weight-kg="form.currentWeightKg"
          :height-cm="form.heightCm"
          :age="Number(form.age)"
          :activity-level="form.activityLevel"
          :weight-unit="form.weightUnit"
        />

        <div
          v-if="canRecalculate"
          class="rounded-[var(--radius-lg)] border border-[var(--color-primary)] bg-[var(--color-bg)] p-3 text-center"
        >
          <p class="text-xs text-[var(--color-text-muted)]">New daily calorie goal</p>
          <p class="text-2xl font-bold text-[var(--color-primary)]">
            {{ recalculatedCalorieGoal }}
          </p>
        </div>

        <BaseButton type="submit" full-width :disabled="!canRecalculate">Save changes</BaseButton>
      </form>
    </BaseCard>

    <BaseCard class="mb-4">
      <p class="text-sm text-[var(--color-text-muted)]">Signed in as</p>
      <p class="font-medium">{{ authStore.user?.email }}</p>
    </BaseCard>

    <BaseButton variant="danger" full-width @click="handleLogout">Log out</BaseButton>

    <BaseModal
      v-if="isWeightModalOpen"
      :title="editingWeightEntry ? 'Edit weight' : 'Log weight'"
      @close="closeWeightModal"
    >
      <form class="flex flex-col gap-3" @submit.prevent="handleWeightSubmit">
        <BaseInput v-model="weightEntryForm.date" type="date" label="Date" required />
        <BaseInput
          v-model="weightEntryForm.value"
          type="number"
          min="0"
          :label="`Weight (${weightUnit})`"
          required
        />
        <BaseButton type="submit" full-width>Save</BaseButton>
      </form>
    </BaseModal>
  </div>
</template>
