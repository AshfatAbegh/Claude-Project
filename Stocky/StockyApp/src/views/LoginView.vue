<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import GoogleSignInButton from '@/components/base/GoogleSignInButton.vue'

const authStore = useAuthStore()
const router = useRouter()

const email = ref('')
const password = ref('')
const errorMessage = ref('')

async function handleSubmit() {
  errorMessage.value = ''
  try {
    await authStore.login(email.value, password.value)
    router.push('/')
  } catch (err) {
    errorMessage.value = err.message
  }
}

async function handleGoogleSignIn() {
  errorMessage.value = ''
  try {
    await authStore.loginWithGoogle()
    router.push('/')
  } catch (err) {
    errorMessage.value = err.message
  }
}
</script>

<template>
  <div>
    <h1 class="mb-1 text-2xl font-bold">Welcome back</h1>
    <p class="mb-6 text-sm text-[var(--color-text-muted)]">Log in to keep tracking your meals.</p>

    <GoogleSignInButton class="mb-4" :disabled="authStore.isLoading" @click="handleGoogleSignIn" />

    <div class="mb-4 flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
      <div class="h-px flex-1 bg-[var(--color-border)]" />
      <span>or</span>
      <div class="h-px flex-1 bg-[var(--color-border)]" />
    </div>

    <form class="flex flex-col gap-3" @submit.prevent="handleSubmit">
      <BaseInput v-model="email" type="email" label="Email" required />
      <BaseInput v-model="password" type="password" label="Password" required />
      <p v-if="errorMessage" class="text-sm text-[var(--color-danger)]">{{ errorMessage }}</p>
      <BaseButton type="submit" full-width :disabled="authStore.isLoading">Log in</BaseButton>
    </form>

    <p class="mt-4 text-center text-sm text-[var(--color-text-muted)]">
      Don't have an account?
      <RouterLink to="/signup" class="text-[var(--color-primary)]">Sign up</RouterLink>
    </p>
  </div>
</template>
