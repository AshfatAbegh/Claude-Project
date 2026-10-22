<script setup>
defineProps({
  variant: {
    type: String,
    default: 'primary',
    validator: (value) => ['primary', 'secondary', 'danger', 'ghost'].includes(value),
  },
  type: {
    type: String,
    default: 'button',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  fullWidth: {
    type: Boolean,
    default: false,
  },
})

defineEmits(['click'])

const variantClasses = {
  primary: 'bg-[var(--color-primary)] text-white active:bg-[var(--color-primary-dark)]',
  secondary:
    'bg-[var(--color-surface)] text-[var(--color-text)] border border-[var(--color-border)]',
  danger: 'bg-[var(--color-danger)] text-white',
  ghost: 'bg-transparent text-[var(--color-primary)]',
}
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    class="rounded-[var(--radius-md)] px-4 py-2.5 text-sm font-medium transition-opacity disabled:opacity-50"
    :class="[variantClasses[variant], fullWidth ? 'w-full' : '']"
    @click="$emit('click', $event)"
  >
    <slot />
  </button>
</template>
