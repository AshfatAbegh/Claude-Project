<script setup>
import { computed, onMounted } from 'vue'
import BaseCard from '@/components/base/BaseCard.vue'
import DateNav from '@/components/meal/DateNav.vue'
import MealSection from '@/components/meal/MealSection.vue'
import MacroBar from '@/components/food/MacroBar.vue'
import { useDailyLogStore } from '@/stores/dailyLog'
import { useDailySummary } from '@/composables/useDailySummary'
import { MEAL_TYPES } from '@/utils/macros'

const dailyLogStore = useDailyLogStore()
const { totals, macroGoals, caloriesRemaining, calorieGoal } = useDailySummary()

onMounted(() => {
  dailyLogStore.fetchEntriesForDate(dailyLogStore.selectedDate)
})

const selectedDate = computed({
  get: () => dailyLogStore.selectedDate,
  set: (value) => dailyLogStore.setSelectedDate(value),
})

function handleDeleteEntry(entry) {
  dailyLogStore.removeEntry(entry.id)
}
</script>

<template>
  <div class="mx-auto max-w-md p-4">
    <DateNav v-model="selectedDate" class="mb-4" />

    <BaseCard class="mb-4 text-center">
      <p class="text-sm text-[var(--color-text-muted)]">Calories remaining</p>
      <p class="text-4xl font-bold text-[var(--color-primary)]">{{ caloriesRemaining }}</p>
      <p class="mb-3 text-xs text-[var(--color-text-muted)]">
        {{ totals.calories }} consumed of {{ calorieGoal }} goal
      </p>
      <div class="flex flex-col gap-2">
        <MacroBar
          label="Protein"
          :consumed="totals.protein"
          :goal="macroGoals.proteinG"
          color="var(--color-protein)"
        />
        <MacroBar
          label="Carbs"
          :consumed="totals.carbs"
          :goal="macroGoals.carbsG"
          color="var(--color-carbs)"
        />
        <MacroBar
          label="Fat"
          :consumed="totals.fat"
          :goal="macroGoals.fatG"
          color="var(--color-fat)"
        />
      </div>
    </BaseCard>

    <div class="flex flex-col gap-4">
      <MealSection
        v-for="meal in MEAL_TYPES"
        :key="meal.id"
        :title="meal.label"
        :entries="dailyLogStore.entriesForMeal(meal.id)"
        @delete-entry="handleDeleteEntry"
      />
    </div>
  </div>
</template>
