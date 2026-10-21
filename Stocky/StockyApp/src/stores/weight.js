import { defineStore } from 'pinia'
import {
  listWeightEntries,
  createWeightEntry,
  updateWeightEntry,
  deleteWeightEntry,
} from '@/services/weightEntryService'
import { useAuthStore } from './auth'

export const useWeightStore = defineStore('weight', {
  state: () => ({
    entries: [],
    isLoaded: false,
    isLoading: false,
  }),
  getters: {
    latestEntry: (state) => state.entries[0] || null,
  },
  actions: {
    async fetchEntries() {
      const authStore = useAuthStore()
      if (!authStore.user) return
      this.isLoading = true
      try {
        this.entries = await listWeightEntries(authStore.user.uid)
        this.isLoaded = true
      } finally {
        this.isLoading = false
      }
    },

    async addEntry(entry) {
      const authStore = useAuthStore()
      const ref = await createWeightEntry(authStore.user.uid, entry)
      this.entries.unshift({ id: ref.id, ...entry })
      this.entries.sort((a, b) => b.date.localeCompare(a.date))
    },

    async editEntry(entryId, partialEntry) {
      const authStore = useAuthStore()
      await updateWeightEntry(authStore.user.uid, entryId, partialEntry)
      const index = this.entries.findIndex((entry) => entry.id === entryId)
      if (index !== -1) this.entries[index] = { ...this.entries[index], ...partialEntry }
    },

    async removeEntry(entryId) {
      const authStore = useAuthStore()
      await deleteWeightEntry(authStore.user.uid, entryId)
      this.entries = this.entries.filter((entry) => entry.id !== entryId)
    },
  },
})
