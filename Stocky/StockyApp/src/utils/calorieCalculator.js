import { lbToKg } from './units'

export const ACTIVITY_LEVELS = [
  { id: 'sedentary', label: 'Sedentary', description: 'Little or no exercise', multiplier: 1.2 },
  {
    id: 'light',
    label: 'Lightly active',
    description: 'Exercise 1-3 days/week',
    multiplier: 1.375,
  },
  {
    id: 'moderate',
    label: 'Moderately active',
    description: 'Exercise 3-5 days/week',
    multiplier: 1.55,
  },
  { id: 'active', label: 'Very active', description: 'Exercise 6-7 days/week', multiplier: 1.725 },
  {
    id: 'very_active',
    label: 'Extremely active',
    description: 'Hard daily exercise or physical job',
    multiplier: 1.9,
  },
]

export const RATE_OPTIONS = [
  { id: 'gain_1', label: 'Gain 1 lb/week', weeklyRateLb: -1 },
  { id: 'gain_0_5', label: 'Gain 0.5 lb/week', weeklyRateLb: -0.5 },
  { id: 'maintain', label: 'Maintain weight', weeklyRateLb: 0 },
  { id: 'lose_0_5', label: 'Lose 0.5 lb/week', weeklyRateLb: 0.5 },
  { id: 'lose_1', label: 'Lose 1 lb/week', weeklyRateLb: 1 },
  { id: 'lose_1_5', label: 'Lose 1.5 lb/week', weeklyRateLb: 1.5 },
  { id: 'lose_2', label: 'Lose 2 lb/week', weeklyRateLb: 2 },
]

const CALORIES_PER_LB_BODY_FAT = 3500

const MACRO_SPLIT = { protein: 0.3, carbs: 0.4, fat: 0.3 }
const CALORIES_PER_GRAM = { protein: 4, carbs: 4, fat: 9 }

function getActivityMultiplier(activityLevel) {
  return ACTIVITY_LEVELS.find((level) => level.id === activityLevel)?.multiplier || 1.2
}

export function calculateBmr({ gender, weightKg, heightCm, age }) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age
  return gender === 'male' ? base + 5 : base - 161
}

export function calculateTdee({ gender, weightKg, heightCm, age, activityLevel }) {
  const bmr = calculateBmr({ gender, weightKg, heightCm, age })
  return bmr * getActivityMultiplier(activityLevel)
}

export function calculateGoalCalories({
  gender,
  weightKg,
  heightCm,
  age,
  activityLevel,
  weeklyRateLb,
}) {
  const tdee = calculateTdee({ gender, weightKg, heightCm, age, activityLevel })
  const dailyDelta = (weeklyRateLb * CALORIES_PER_LB_BODY_FAT) / 7
  return Math.max(1200, Math.round(tdee - dailyDelta))
}

export function calculateRateComparison({ gender, weightKg, heightCm, age, activityLevel }) {
  return RATE_OPTIONS.map((option) => ({
    ...option,
    calories: calculateGoalCalories({
      gender,
      weightKg,
      heightCm,
      age,
      activityLevel,
      weeklyRateLb: option.weeklyRateLb,
    }),
  }))
}

export function calculateMacroGoals(calorieGoal) {
  return {
    proteinG: Math.round((calorieGoal * MACRO_SPLIT.protein) / CALORIES_PER_GRAM.protein),
    carbsG: Math.round((calorieGoal * MACRO_SPLIT.carbs) / CALORIES_PER_GRAM.carbs),
    fatG: Math.round((calorieGoal * MACRO_SPLIT.fat) / CALORIES_PER_GRAM.fat),
  }
}

export function weeklyRateLbToDisplayUnit(weeklyRateLb, unit) {
  if (unit === 'kg') {
    return Math.round(lbToKg(weeklyRateLb) * 100) / 100
  }
  return weeklyRateLb
}
