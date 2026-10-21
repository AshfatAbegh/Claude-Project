import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useFoodLibraryStore } from '../foodLibrary'
import { useAuthStore } from '../auth'

vi.mock('@/services/foodItemService', () => ({
  listFoodItems: vi.fn(),
  createFoodItem: vi.fn(),
  updateFoodItem: vi.fn(),
  deleteFoodItem: vi.fn(),
}))

import {
  listFoodItems,
  createFoodItem,
  updateFoodItem,
  deleteFoodItem,
} from '@/services/foodItemService'

beforeEach(() => {
  setActivePinia(createPinia())
  useAuthStore().user = { uid: 'user-1' }
  vi.clearAllMocks()
})

describe('filteredBySearch', () => {
  it('returns all items when the search term is blank', () => {
    const store = useFoodLibraryStore()
    store.items = [
      { id: '1', name: 'Apple' },
      { id: '2', name: 'Banana' },
    ]
    expect(store.filteredBySearch('   ')).toHaveLength(2)
  })

  it('filters items case-insensitively by name', () => {
    const store = useFoodLibraryStore()
    store.items = [
      { id: '1', name: 'Grilled Chicken' },
      { id: '2', name: 'Banana' },
    ]
    expect(store.filteredBySearch('chick').map((item) => item.id)).toEqual(['1'])
  })
})

describe('fetchItems', () => {
  it('loads items for the current user and marks the store as loaded', async () => {
    listFoodItems.mockResolvedValue([{ id: '1', name: 'Apple' }])
    const store = useFoodLibraryStore()

    await store.fetchItems()

    expect(listFoodItems).toHaveBeenCalledWith('user-1')
    expect(store.items).toHaveLength(1)
    expect(store.isLoaded).toBe(true)
  })
})

describe('addItem', () => {
  it('creates via the service and inserts into state alphabetically sorted', async () => {
    createFoodItem.mockResolvedValue({ id: 'new-id' })
    const store = useFoodLibraryStore()
    store.items = [{ id: 'z', name: 'Zucchini' }]

    const created = await store.addItem({ name: 'Apple', caloriesPerServing: 95 })

    expect(createFoodItem).toHaveBeenCalledWith('user-1', { name: 'Apple', caloriesPerServing: 95 })
    expect(created.id).toBe('new-id')
    expect(store.items.map((item) => item.name)).toEqual(['Apple', 'Zucchini'])
  })
})

describe('editItem', () => {
  it('updates via the service and patches the matching item in state', async () => {
    const store = useFoodLibraryStore()
    store.items = [{ id: '1', name: 'Apple', caloriesPerServing: 95 }]

    await store.editItem('1', { caloriesPerServing: 100 })

    expect(updateFoodItem).toHaveBeenCalledWith('user-1', '1', { caloriesPerServing: 100 })
    expect(store.items[0].caloriesPerServing).toBe(100)
  })
})

describe('removeItem', () => {
  it('deletes via the service and removes it from state', async () => {
    const store = useFoodLibraryStore()
    store.items = [
      { id: '1', name: 'Apple' },
      { id: '2', name: 'Banana' },
    ]

    await store.removeItem('1')

    expect(deleteFoodItem).toHaveBeenCalledWith('user-1', '1')
    expect(store.items.map((item) => item.id)).toEqual(['2'])
  })
})
