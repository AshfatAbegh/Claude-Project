import { defineStore } from 'pinia'
import {
  listFoodItems,
  createFoodItem,
  updateFoodItem,
  deleteFoodItem,
} from '@/services/foodItemService'
import { useAuthStore } from './auth'

export const useFoodLibraryStore = defineStore('foodLibrary', {
  state: () => ({
    items: [],
    isLoaded: false,
    isLoading: false,
  }),
  getters: {
    filteredBySearch: (state) => (search) => {
      const term = search.trim().toLowerCase()
      if (!term) return state.items
      return state.items.filter((item) => item.name.toLowerCase().includes(term))
    },
  },
  actions: {
    async fetchItems() {
      const authStore = useAuthStore()
      if (!authStore.user) return
      this.isLoading = true
      try {
        this.items = await listFoodItems(authStore.user.uid)
        this.isLoaded = true
      } finally {
        this.isLoading = false
      }
    },

    async addItem(item) {
      const authStore = useAuthStore()
      const ref = await createFoodItem(authStore.user.uid, item)
      this.items.push({ id: ref.id, ...item })
      this.items.sort((a, b) => a.name.localeCompare(b.name))
      return { id: ref.id, ...item }
    },

    async editItem(foodItemId, partialItem) {
      const authStore = useAuthStore()
      await updateFoodItem(authStore.user.uid, foodItemId, partialItem)
      const index = this.items.findIndex((item) => item.id === foodItemId)
      if (index !== -1) this.items[index] = { ...this.items[index], ...partialItem }
    },

    async removeItem(foodItemId) {
      const authStore = useAuthStore()
      await deleteFoodItem(authStore.user.uid, foodItemId)
      this.items = this.items.filter((item) => item.id !== foodItemId)
    },
  },
})
