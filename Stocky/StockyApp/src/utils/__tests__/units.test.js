import { describe, it, expect } from 'vitest'
import { lbToKg, kgToLb, cmToFeetInches, feetInchesToCm } from '../units'

describe('lbToKg / kgToLb', () => {
  it('converts pounds to kilograms', () => {
    expect(lbToKg(150)).toBeCloseTo(68.04, 1)
  })

  it('converts kilograms to pounds', () => {
    expect(kgToLb(68.0389)).toBeCloseTo(150, 1)
  })

  it('round-trips a value within rounding error', () => {
    expect(kgToLb(lbToKg(200))).toBeCloseTo(200, 6)
  })
})

describe('cmToFeetInches', () => {
  it('converts a known height', () => {
    expect(cmToFeetInches(180)).toEqual({ feet: 5, inches: 11 })
  })

  it('rounds inches to the nearest whole number', () => {
    expect(cmToFeetInches(170)).toEqual({ feet: 5, inches: 7 })
  })
})

describe('feetInchesToCm', () => {
  it('converts feet and inches to cm', () => {
    expect(feetInchesToCm(5, 11)).toBeCloseTo(180.34, 1)
  })

  it('handles 0 inches', () => {
    expect(feetInchesToCm(6, 0)).toBeCloseTo(182.88, 1)
  })
})
