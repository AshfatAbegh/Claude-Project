import { describe, it, expect } from 'vitest'
import { scaleByQuantity, sumCalories, sumMacro, sumAllMacros, clampProgress } from '../macros'

describe('scaleByQuantity', () => {
  it('multiplies the per-serving value by quantity', () => {
    expect(scaleByQuantity(100, 2)).toBe(200)
  })

  it('handles fractional quantities', () => {
    expect(scaleByQuantity(80, 1.5)).toBe(120)
  })

  it('treats missing values as zero', () => {
    expect(scaleByQuantity(undefined, 2)).toBe(0)
    expect(scaleByQuantity(100, undefined)).toBe(0)
  })
})

describe('sumCalories', () => {
  it('sums calories across entries, scaled by quantity', () => {
    const entries = [
      { caloriesPerServing: 100, quantity: 2 },
      { caloriesPerServing: 50, quantity: 1 },
    ]
    expect(sumCalories(entries)).toBe(250)
  })

  it('returns 0 for an empty list', () => {
    expect(sumCalories([])).toBe(0)
  })
})

describe('sumMacro', () => {
  it('sums a specific macro field across entries, scaled by quantity', () => {
    const entries = [
      { proteinPerServing: 10, quantity: 2 },
      { proteinPerServing: 5, quantity: 3 },
    ]
    expect(sumMacro(entries, 'proteinPerServing')).toBe(35)
  })
})

describe('sumAllMacros', () => {
  it('rounds and totals calories and all three macros', () => {
    const entries = [
      {
        caloriesPerServing: 100,
        proteinPerServing: 10.4,
        carbsPerServing: 20.6,
        fatPerServing: 5.5,
        quantity: 1,
      },
    ]
    expect(sumAllMacros(entries)).toEqual({ calories: 100, protein: 10, carbs: 21, fat: 6 })
  })

  it('returns all zeros for no entries', () => {
    expect(sumAllMacros([])).toEqual({ calories: 0, protein: 0, carbs: 0, fat: 0 })
  })
})

describe('clampProgress', () => {
  it('computes a percentage of goal reached', () => {
    expect(clampProgress(50, 100)).toBe(50)
  })

  it('clamps above 100%', () => {
    expect(clampProgress(150, 100)).toBe(100)
  })

  it('clamps negative consumed to 0%', () => {
    expect(clampProgress(-10, 100)).toBe(0)
  })

  it('returns 0 when goal is 0 to avoid dividing by zero', () => {
    expect(clampProgress(50, 0)).toBe(0)
  })
})
