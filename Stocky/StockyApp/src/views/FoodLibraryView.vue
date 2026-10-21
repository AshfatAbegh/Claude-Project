<script setup>
import { ref, computed, onMounted } from 'vue'
import BaseCard from '@/components/base/BaseCard.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseModal from '@/components/base/BaseModal.vue'
import BaseEmptyState from '@/components/base/BaseEmptyState.vue'
import FoodListItem from '@/components/food/FoodListItem.vue'
import FoodItemForm from '@/components/food/FoodItemForm.vue'
import { useFoodLibraryStore } from '@/stores/foodLibrary'

const foodLibraryStore = useFoodLibraryStore()
const search = ref('')
const editingItem = ref(null)
const isCreating = ref(false)

onMounted(() => {
  if (!foodLibraryStore.isLoaded) foodLibraryStore.fetchItems()
})

const results = computed(() => foodLibraryStore.filteredBySearch(search.value))

function startEdit(item) {
  editingItem.value = item
}

function closeEdit() {
  editingItem.value = null
  isCreating.value = false
}

async function handleUpdate(formValue) {
  await foodLibraryStore.editItem(editingItem.value.id, {
    name: formValue.name,
    caloriesPerServing: Number(formValue.caloriesPerServing),
    proteinPerServing: Number(formValue.proteinPerServing),
    carbsPerServing: Number(formValue.carbsPerServing),
    fatPerServing: Number(formValue.fatPerServing),
    servingUnit: formValue.servingUnit,
  })
  closeEdit()
}

async function handleCreate(formValue) {
  await foodLibraryStore.addItem({
    name: formValue.name,
    caloriesPerServing: Number(formValue.caloriesPerServing),
    proteinPerServing: Number(formValue.proteinPerServing),
    carbsPerServing: Number(formValue.carbsPerServing),
    fatPerServing: Number(formValue.fatPerServing),
    servingUnit: formValue.servingUnit,
  })
  closeEdit()
}

function handleDelete(item) {
  foodLibraryStore.removeItem(item.id)
}
</script>

<template>
  <div class="mx-auto max-w-md p-4">
    <div class="mb-4 flex items-center justify-between">
      <h1 class="text-xl font-bold">Food Library</h1>
      <BaseButton @click="isCreating = true">+ New</BaseButton>
    </div>

    <BaseInput v-model="search" placeholder="Search your foods" class="mb-4" />

    <BaseCard :padded="false">
      <BaseEmptyState v-if="results.length === 0" message="Your food library is empty." />
      <div class="px-4">
        <FoodListItem
          v-for="item in results"
          :key="item.id"
          :name="item.name"
          :calories="item.caloriesPerServing"
          :subtitle="`per ${item.servingUnit}`"
          deletable
          @click="startEdit(item)"
          @delete="handleDelete(item)"
        />
      </div>
    </BaseCard>

    <BaseModal v-if="editingItem" title="Edit food" @close="closeEdit">
      <FoodItemForm
        :initial-value="editingItem"
        submit-label="Save changes"
        @submit="handleUpdate"
      />
    </BaseModal>

    <BaseModal v-if="isCreating" title="New food" @close="closeEdit">
      <FoodItemForm submit-label="Create" @submit="handleCreate" />
    </BaseModal>
  </div>
</template>
