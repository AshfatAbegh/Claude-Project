<script setup>
import { computed } from 'vue'
import { addDays, formatDisplayDate, isToday, todayKey } from '@/utils/date'

const props = defineProps({
  modelValue: {
    type: String,
    required: true,
  },
})

const emit = defineEmits(['update:modelValue'])

const displayDate = computed(() => formatDisplayDate(props.modelValue))
const showTodayButton = computed(() => !isToday(props.modelValue))

function goToPreviousDay() {
  emit('update:modelValue', addDays(props.modelValue, -1))
}

function goToNextDay() {
  emit('update:modelValue', addDays(props.modelValue, 1))
}

function goToToday() {
  emit('update:modelValue', todayKey())
}
</script>

<template>
  <div class="flex items-center justify-between">
    <button class="px-3 py-2 text-xl" aria-label="Previous day" @click="goToPreviousDay">
      &lsaquo;
    </button>
    <div class="flex flex-col items-center">
      <span class="font-semibold">{{ displayDate }}</span>
      <button v-if="showTodayButton" class="text-xs text-[var(--color-primary)]" @click="goToToday">
        Jump to today
      </button>
    </div>
    <button class="px-3 py-2 text-xl" aria-label="Next day" @click="goToNextDay">&rsaquo;</button>
  </div>
</template>
