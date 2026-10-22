<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseEmptyState from '@/components/base/BaseEmptyState.vue'
import FoodListItem from '@/components/food/FoodListItem.vue'
import FoodItemForm from '@/components/food/FoodItemForm.vue'
import { useFoodLibraryStore } from '@/stores/foodLibrary'
import { useDailyLogStore } from '@/stores/dailyLog'
import { MEAL_TYPES } from '@/utils/macros'

const router = useRouter()
const foodLibraryStore = useFoodLibraryStore()
const dailyLogStore = useDailyLogStore()

const mode = ref('search')
const search = ref('')
const selectedItem = ref(null)
const mealType = ref(null)
const quantity = ref(1)

onMounted(() => {
  if (!foodLibraryStore.isLoaded) foodLibraryStore.fetchItems()
})

const suggestions = computed(() => {
  if (!search.value.trim()) return []
  return foodLibraryStore.filteredBySearch(search.value).slice(0, 8)
})

function selectItem(item) {
  selectedItem.value = item
  quantity.value = 1
  mealType.value = null
}

function backToSearch() {
  selectedItem.value = null
}

async function createAndSelect(formValue) {
  const createdItem = await foodLibraryStore.addItem({
    name: formValue.name,
    caloriesPerServing: Number(formValue.caloriesPerServing),
    proteinPerServing: Number(formValue.proteinPerServing),
    carbsPerServing: Number(formValue.carbsPerServing),
    fatPerServing: Number(formValue.fatPerServing),
    servingUnit: formValue.servingUnit,
  })
  mode.value = 'search'
  selectItem(createdItem)
}

const canConfirm = computed(
  () => selectedItem.value && mealType.value && Number(quantity.value) > 0,
)

async function handleConfirm() {
  if (!canConfirm.value) return
  await dailyLogStore.logFood({
    foodItem: selectedItem.value,
    mealType: mealType.value,
    quantity: Number(quantity.value),
  })
  router.push('/')
}
</script>

<template>
  <div class="mx-auto max-w-md p-4">
    <div class="mb-4 flex items-center gap-3">
      <button class="text-xl" aria-label="Close" @click="router.push('/')">&larr;</button>
      <h1 class="text-xl font-bold">Log Food</h1>
    </div>

    <template v-if="!selectedItem">
      <div class="mb-3 flex gap-2">
        <button
          class="flex-1 rounded-[var(--radius-md)] py-2 text-sm font-medium"
          :class="
            mode === 'search' ? 'bg-[var(--color-primary)] text-white' : 'bg-[var(--color-bg)]'
          "
          @click="mode = 'search'"
        >
          Search
        </button>
        <button
          class="flex-1 rounded-[var(--radius-md)] py-2 text-sm font-medium"
          :class="
            mode === 'create' ? 'bg-[var(--color-primary)] text-white' : 'bg-[var(--color-bg)]'
          "
          @click="mode = 'create'"
        >
          New food
        </button>
      </div>

      <template v-if="mode === 'search'">
        <BaseInput v-model="search" placeholder="Search your food library" />

        <div v-if="search.trim()" class="mt-2">
          <BaseEmptyState
            v-if="suggestions.length === 0"
            message="No matching foods. Try 'New food' above."
          />
          <FoodListItem
            v-for="item in suggestions"
            :key="item.id"
            :name="item.name"
            :calories="item.caloriesPerServing"
            :subtitle="`per ${item.servingUnit}`"
            @click="selectItem(item)"
          />
        </div>
      </template>

      <FoodItemForm v-else submit-label="Create" @submit="createAndSelect" />
    </template>

    <template v-else>
      <button class="mb-3 text-sm text-[var(--color-primary)]" @click="backToSearch">
        &larr; Back to search
      </button>

      <p class="mb-4 text-lg font-semibold">{{ selectedItem.name }}</p>

      <div class="mb-4">
        <p class="mb-2 text-sm font-medium">Which meal?</p>
        <div class="grid grid-cols-2 gap-2">
          <button
            v-for="meal in MEAL_TYPES"
            :key="meal.id"
            type="button"
            class="rounded-[var(--radius-md)] border py-2 text-sm font-medium"
            :class="
              mealType === meal.id
                ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                : 'border-[var(--color-border)] bg-[var(--color-surface)]'
            "
            @click="mealType = meal.id"
          >
            {{ meal.label }}
          </button>
        </div>
      </div>

      <BaseInput
        v-model="quantity"
        type="number"
        min="0"
        step="0.5"
        :label="`Servings (${selectedItem.servingUnit})`"
      />

      <BaseButton class="mt-4" full-width :disabled="!canConfirm" @click="handleConfirm"
        >Log it</BaseButton
      >
    </template>
  </div>
</template>
