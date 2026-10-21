import { defineStore } from 'pinia'
import {
  listLogEntriesForDate,
  createLogEntry,
  updateLogEntry,
  deleteLogEntry,
} from '@/services/logEntryService'
import { todayKey } from '@/utils/date'
import { useAuthStore } from './auth'

export const useDailyLogStore = defineStore('dailyLog', {
  state: () => ({
    selectedDate: todayKey(),
    entriesByDate: {},
    isLoading: false,
  }),
  getters: {
    entriesForSelectedDate: (state) => state.entriesByDate[state.selectedDate] || [],
    entriesForMeal: (state) => (mealType) =>
      (state.entriesByDate[state.selectedDate] || []).filter(
        (entry) => entry.mealType === mealType,
      ),
  },
  actions: {
    setSelectedDate(dateKey) {
      this.selectedDate = dateKey
      if (!this.entriesByDate[dateKey]) this.fetchEntriesForDate(dateKey)
    },

    async fetchEntriesForDate(dateKey) {
      const authStore = useAuthStore()
      if (!authStore.user) return
      this.isLoading = true
      try {
        this.entriesByDate[dateKey] = await listLogEntriesForDate(authStore.user.uid, dateKey)
      } finally {
        this.isLoading = false
      }
    },

    async logFood({ foodItem, mealType, quantity, date }) {
      const authStore = useAuthStore()
      const dateKey = date || this.selectedDate
      const entry = {
        date: dateKey,
        mealType,
        foodItemId: foodItem.id,
        name: foodItem.name,
        caloriesPerServing: foodItem.caloriesPerServing,
        proteinPerServing: foodItem.proteinPerServing,
        carbsPerServing: foodItem.carbsPerServing,
        fatPerServing: foodItem.fatPerServing,
        servingUnit: foodItem.servingUnit,
        quantity,
      }
      const ref = await createLogEntry(authStore.user.uid, entry)
      const createdEntry = { id: ref.id, ...entry }
      if (!this.entriesByDate[dateKey]) this.entriesByDate[dateKey] = []
      this.entriesByDate[dateKey].push(createdEntry)
      return createdEntry
    },

    async updateEntryQuantity(entryId, quantity) {
      const authStore = useAuthStore()
      await updateLogEntry(authStore.user.uid, entryId, { quantity })
      const list = this.entriesByDate[this.selectedDate] || []
      const index = list.findIndex((entry) => entry.id === entryId)
      if (index !== -1) list[index] = { ...list[index], quantity }
    },

    async removeEntry(entryId) {
      const authStore = useAuthStore()
      await deleteLogEntry(authStore.user.uid, entryId)
      this.entriesByDate[this.selectedDate] = (this.entriesByDate[this.selectedDate] || []).filter(
        (entry) => entry.id !== entryId,
      )
    },
  },
})
