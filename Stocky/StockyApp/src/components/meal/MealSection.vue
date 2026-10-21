<script setup>
import { computed } from 'vue'
import BaseCard from '@/components/base/BaseCard.vue'
import BaseEmptyState from '@/components/base/BaseEmptyState.vue'
import FoodListItem from '@/components/food/FoodListItem.vue'
import { sumCalories, scaleByQuantity } from '@/utils/macros'

const props = defineProps({
  title: {
    type: String,
    required: true,
  },
  entries: {
    type: Array,
    default: () => [],
  },
})

defineEmits(['select-entry', 'delete-entry'])

const mealCalories = computed(() => Math.round(sumCalories(props.entries)))
</script>

<template>
  <BaseCard>
    <div class="mb-2 flex items-center justify-between">
      <h3 class="font-semibold">{{ title }}</h3>
      <span class="text-sm text-[var(--color-text-muted)]">{{ mealCalories }} cal</span>
    </div>

    <BaseEmptyState v-if="entries.length === 0" message="No food logged yet." />
    <FoodListItem
      v-for="entry in entries"
      :key="entry.id"
      :name="entry.name"
      :calories="Math.round(scaleByQuantity(entry.caloriesPerServing, entry.quantity))"
      :subtitle="`${entry.quantity} x ${entry.servingUnit}`"
      deletable
      @click="$emit('select-entry', entry)"
      @delete="$emit('delete-entry', entry)"
    />
  </BaseCard>
</template>
