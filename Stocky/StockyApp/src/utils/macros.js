export const MEAL_TYPES = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snacks', label: 'Snacks' },
]

export function scaleByQuantity(perServingValue, quantity) {
  return Math.round((Number(perServingValue) || 0) * (Number(quantity) || 0) * 100) / 100
}

export function sumCalories(entries) {
  return entries.reduce(
    (total, entry) => total + scaleByQuantity(entry.caloriesPerServing, entry.quantity),
    0,
  )
}

export function sumMacro(entries, macroKey) {
  return entries.reduce(
    (total, entry) => total + scaleByQuantity(entry[macroKey], entry.quantity),
    0,
  )
}

export function sumAllMacros(entries) {
  return {
    calories: Math.round(sumCalories(entries)),
    protein: Math.round(sumMacro(entries, 'proteinPerServing')),
    carbs: Math.round(sumMacro(entries, 'carbsPerServing')),
    fat: Math.round(sumMacro(entries, 'fatPerServing')),
  }
}

export function clampProgress(consumed, goal) {
  if (!goal) return 0
  return Math.min(100, Math.max(0, Math.round((consumed / goal) * 100)))
}
