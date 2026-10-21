import { defineStore } from 'pinia'
import { signUp, logIn, signInWithGoogle, logOut, watchAuthState } from '@/services/authService'
import { createUserProfile, getUserProfile, updateUserProfile } from '@/services/userService'

const DEFAULT_PROFILE = {
  gender: 'female',
  age: null,
  heightCm: null,
  activityLevel: 'light',
  weeklyRateLb: 0,
  dailyCalorieGoal: 2000,
  macroGoals: { proteinG: 150, carbsG: 200, fatG: 65 },
  weightUnit: 'lb',
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    profile: null,
    isReady: false,
    isLoading: false,
    error: null,
  }),
  getters: {
    isAuthenticated: (state) => !!state.user,
    needsOnboarding: (state) => state.user && !state.profile,
  },
  actions: {
    init() {
      watchAuthState(async (firebaseUser) => {
        this.user = firebaseUser ? { uid: firebaseUser.uid, email: firebaseUser.email } : null
        this.profile = this.user ? await getUserProfile(this.user.uid) : null
        this.isReady = true
      })
    },

    async register(email, password) {
      this.isLoading = true
      this.error = null
      try {
        const credential = await signUp(email, password)
        this.user = { uid: credential.user.uid, email: credential.user.email }
        this.profile = null
      } catch (err) {
        this.error = err.message
        throw err
      } finally {
        this.isLoading = false
      }
    },

    async login(email, password) {
      await this._loginWithCredentialFn(() => logIn(email, password))
    },

    async loginWithGoogle() {
      await this._loginWithCredentialFn(() => signInWithGoogle())
    },

    async _loginWithCredentialFn(getCredential) {
      this.isLoading = true
      this.error = null
      try {
        const credential = await getCredential()
        this.user = { uid: credential.user.uid, email: credential.user.email }
        this.profile = await getUserProfile(this.user.uid)
      } catch (err) {
        this.error = err.message
        throw err
      } finally {
        this.isLoading = false
      }
    },

    async logout() {
      await logOut()
      this.user = null
      this.profile = null
    },

    async completeOnboarding(partialProfile) {
      if (!this.user) return
      const profile = { ...DEFAULT_PROFILE, ...partialProfile }
      await createUserProfile(this.user.uid, profile)
      this.profile = profile
    },

    async saveProfile(partialProfile) {
      if (!this.user) return
      await updateUserProfile(this.user.uid, partialProfile)
      this.profile = { ...this.profile, ...partialProfile }
    },
  },
})
