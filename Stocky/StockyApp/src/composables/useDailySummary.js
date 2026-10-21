import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useDailyLogStore } from '@/stores/dailyLog'
import { sumAllMacros, clampProgress } from '@/utils/macros'

export function useDailySummary() {
  const authStore = useAuthStore()
  const dailyLogStore = useDailyLogStore()

  const totals = computed(() => sumAllMacros(dailyLogStore.entriesForSelectedDate))

  const calorieGoal = computed(() => authStore.profile?.dailyCalorieGoal || 0)
  const macroGoals = computed(
    () => authStore.profile?.macroGoals || { proteinG: 0, carbsG: 0, fatG: 0 },
  )

  const caloriesRemaining = computed(() => Math.max(0, calorieGoal.value - totals.value.calories))
  const calorieProgress = computed(() => clampProgress(totals.value.calories, calorieGoal.value))

  return {
    totals,
    calorieGoal,
    macroGoals,
    caloriesRemaining,
    calorieProgress,
  }
}
