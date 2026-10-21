import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useDailyLogStore } from '../dailyLog'
import { useAuthStore } from '../auth'

vi.mock('@/services/logEntryService', () => ({
  listLogEntriesForDate: vi.fn(),
  createLogEntry: vi.fn(),
  updateLogEntry: vi.fn(),
  deleteLogEntry: vi.fn(),
}))

import {
  listLogEntriesForDate,
  createLogEntry,
  updateLogEntry,
  deleteLogEntry,
} from '@/services/logEntryService'

const foodItem = {
  id: 'food-1',
  name: 'Chicken breast',
  caloriesPerServing: 165,
  proteinPerServing: 31,
  carbsPerServing: 0,
  fatPerServing: 3.6,
  servingUnit: '100g',
}

beforeEach(() => {
  setActivePinia(createPinia())
  useAuthStore().user = { uid: 'user-1' }
  vi.clearAllMocks()
})

describe('entriesForSelectedDate / entriesForMeal getters', () => {
  it('returns an empty list when nothing is loaded for the selected date', () => {
    const store = useDailyLogStore()
    expect(store.entriesForSelectedDate).toEqual([])
    expect(store.entriesForMeal('breakfast')).toEqual([])
  })

  it('filters entries by meal type for the selected date', () => {
    const store = useDailyLogStore()
    store.entriesByDate[store.selectedDate] = [
      { id: '1', mealType: 'breakfast' },
      { id: '2', mealType: 'lunch' },
      { id: '3', mealType: 'breakfast' },
    ]
    expect(store.entriesForMeal('breakfast').map((entry) => entry.id)).toEqual(['1', '3'])
  })
})

describe('logFood', () => {
  it('creates a log entry via the service and appends it to the selected date', async () => {
    createLogEntry.mockResolvedValue({ id: 'entry-1' })
    const store = useDailyLogStore()

    const created = await store.logFood({ foodItem, mealType: 'breakfast', quantity: 2 })

    expect(createLogEntry).toHaveBeenCalledWith(
      'user-1',
      expect.objectContaining({
        date: store.selectedDate,
        mealType: 'breakfast',
        foodItemId: 'food-1',
        name: 'Chicken breast',
        quantity: 2,
      }),
    )
    expect(created.id).toBe('entry-1')
    expect(store.entriesForSelectedDate).toHaveLength(1)
    expect(store.entriesForSelectedDate[0].name).toBe('Chicken breast')
  })

  it('logs against an explicit date rather than the selected date when provided', async () => {
    createLogEntry.mockResolvedValue({ id: 'entry-2' })
    const store = useDailyLogStore()

    await store.logFood({ foodItem, mealType: 'dinner', quantity: 1, date: '2026-01-01' })

    expect(store.entriesByDate['2026-01-01']).toHaveLength(1)
  })
})

describe('updateEntryQuantity', () => {
  it('updates the quantity via the service and in local state', async () => {
    const store = useDailyLogStore()
    store.entriesByDate[store.selectedDate] = [{ id: 'entry-1', quantity: 1 }]

    await store.updateEntryQuantity('entry-1', 3)

    expect(updateLogEntry).toHaveBeenCalledWith('user-1', 'entry-1', { quantity: 3 })
    expect(store.entriesForSelectedDate[0].quantity).toBe(3)
  })
})

describe('removeEntry', () => {
  it('deletes via the service and removes the entry from local state', async () => {
    const store = useDailyLogStore()
    store.entriesByDate[store.selectedDate] = [{ id: 'entry-1' }, { id: 'entry-2' }]

    await store.removeEntry('entry-1')

    expect(deleteLogEntry).toHaveBeenCalledWith('user-1', 'entry-1')
    expect(store.entriesForSelectedDate.map((entry) => entry.id)).toEqual(['entry-2'])
  })
})

describe('setSelectedDate', () => {
  it('fetches entries for a date not already cached', () => {
    listLogEntriesForDate.mockResolvedValue([])
    const store = useDailyLogStore()

    store.setSelectedDate('2026-02-01')

    expect(store.selectedDate).toBe('2026-02-01')
    expect(listLogEntriesForDate).toHaveBeenCalledWith('user-1', '2026-02-01')
  })

  it('does not re-fetch a date already cached', () => {
    const store = useDailyLogStore()
    store.entriesByDate['2026-02-01'] = []

    store.setSelectedDate('2026-02-01')

    expect(listLogEntriesForDate).not.toHaveBeenCalled()
  })
})
