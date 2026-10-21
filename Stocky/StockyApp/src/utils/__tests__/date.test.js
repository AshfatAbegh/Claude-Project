import { describe, it, expect } from 'vitest'
import { toDateKey, todayKey, addDays, formatDisplayDate, isToday } from '../date'

describe('toDateKey', () => {
  it('formats a Date as YYYY-MM-DD', () => {
    expect(toDateKey(new Date(2026, 2, 5))).toBe('2026-03-05')
  })

  it('pads single-digit months and days', () => {
    expect(toDateKey(new Date(2026, 0, 1))).toBe('2026-01-01')
  })

  it('accepts a date string', () => {
    expect(toDateKey('2026-06-15T10:00:00')).toBe('2026-06-15')
  })
})

describe('todayKey', () => {
  it('matches toDateKey for the current date', () => {
    expect(todayKey()).toBe(toDateKey(new Date()))
  })
})

describe('addDays', () => {
  it('adds positive days, rolling into the next month', () => {
    expect(addDays('2026-01-30', 3)).toBe('2026-02-02')
  })

  it('subtracts days, rolling into the previous month', () => {
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('is a no-op for 0 days', () => {
    expect(addDays('2026-05-10', 0)).toBe('2026-05-10')
  })
})

describe('formatDisplayDate', () => {
  it('produces a short weekday/month/day string', () => {
    expect(formatDisplayDate('2026-03-05')).toMatch(/^[A-Za-z]{3}, [A-Za-z]{3} \d{1,2}$/)
  })
})

describe('isToday', () => {
  it('returns true for today', () => {
    expect(isToday(todayKey())).toBe(true)
  })

  it('returns false for a different date', () => {
    expect(isToday(addDays(todayKey(), -1))).toBe(false)
  })
})
