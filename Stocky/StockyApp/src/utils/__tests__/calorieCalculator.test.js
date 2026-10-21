import { describe, it, expect } from 'vitest'
import {
  ACTIVITY_LEVELS,
  RATE_OPTIONS,
  calculateBmr,
  calculateTdee,
  calculateGoalCalories,
  calculateRateComparison,
  calculateMacroGoals,
  weeklyRateLbToDisplayUnit,
} from '../calorieCalculator'

describe('calculateBmr', () => {
  it('computes BMR for a male using Mifflin-St Jeor (+5)', () => {
    expect(calculateBmr({ gender: 'male', weightKg: 80, heightCm: 180, age: 30 })).toBe(1780)
  })

  it('computes BMR for a female using Mifflin-St Jeor (-161)', () => {
    expect(calculateBmr({ gender: 'female', weightKg: 60, heightCm: 165, age: 25 })).toBe(1345.25)
  })
})

describe('calculateTdee', () => {
  it('multiplies BMR by the activity level multiplier', () => {
    const tdee = calculateTdee({
      gender: 'male',
      weightKg: 80,
      heightCm: 180,
      age: 30,
      activityLevel: 'light',
    })
    expect(tdee).toBeCloseTo(1780 * 1.375, 5)
  })

  it('falls back to the sedentary multiplier for an unknown activity level', () => {
    const tdee = calculateTdee({
      gender: 'male',
      weightKg: 80,
      heightCm: 180,
      age: 30,
      activityLevel: 'unknown',
    })
    expect(tdee).toBeCloseTo(1780 * 1.2, 5)
  })
})

describe('calculateGoalCalories', () => {
  const base = { gender: 'male', weightKg: 80, heightCm: 180, age: 30, activityLevel: 'light' }

  it('equals TDEE when maintaining weight', () => {
    expect(calculateGoalCalories({ ...base, weeklyRateLb: 0 })).toBe(2448)
  })

  it('subtracts ~500 kcal/day per lb/week of weight loss', () => {
    expect(calculateGoalCalories({ ...base, weeklyRateLb: 1 })).toBe(1948)
  })

  it('adds ~500 kcal/day per lb/week of weight gain', () => {
    expect(calculateGoalCalories({ ...base, weeklyRateLb: -1 })).toBe(2948)
  })

  it('never drops below the 1200 kcal safety floor', () => {
    const extreme = {
      gender: 'female',
      weightKg: 40,
      heightCm: 150,
      age: 70,
      activityLevel: 'sedentary',
    }
    expect(calculateGoalCalories({ ...extreme, weeklyRateLb: 2 })).toBe(1200)
  })
})

describe('calculateRateComparison', () => {
  it('returns one entry per rate option, each with a calories figure', () => {
    const base = { gender: 'male', weightKg: 80, heightCm: 180, age: 30, activityLevel: 'light' }
    const comparison = calculateRateComparison(base)

    expect(comparison).toHaveLength(RATE_OPTIONS.length)
    comparison.forEach((option) => expect(typeof option.calories).toBe('number'))

    const maintainOption = comparison.find((option) => option.id === 'maintain')
    expect(maintainOption.calories).toBe(2448)
  })
})

describe('calculateMacroGoals', () => {
  it('splits calories 30% protein / 40% carbs / 30% fat into grams', () => {
    expect(calculateMacroGoals(2000)).toEqual({ proteinG: 150, carbsG: 200, fatG: 67 })
  })

  it('returns zero grams for a zero calorie goal', () => {
    expect(calculateMacroGoals(0)).toEqual({ proteinG: 0, carbsG: 0, fatG: 0 })
  })
})

describe('weeklyRateLbToDisplayUnit', () => {
  it('passes lb values through unchanged', () => {
    expect(weeklyRateLbToDisplayUnit(1.5, 'lb')).toBe(1.5)
  })

  it('converts lb to kg, rounded to 2 decimals', () => {
    expect(weeklyRateLbToDisplayUnit(1, 'kg')).toBe(0.45)
  })
})

describe('ACTIVITY_LEVELS', () => {
  it('is ordered from least to most active', () => {
    const multipliers = ACTIVITY_LEVELS.map((level) => level.multiplier)
    expect(multipliers).toEqual([...multipliers].sort((a, b) => a - b))
  })
})
