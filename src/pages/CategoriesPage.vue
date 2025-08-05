<script setup lang="ts">
import { ref } from "vue";
import type { Category, CategoryFormData } from "@/types/category";
import CategoryForm from "@/components/category/CategoryForm.vue";
import CategoryTable from "@/components/category/CategoryTable.vue";
import { Button } from "@/components/ui/button";

// Em um caso real, isso viria de uma API
const categories = ref<Category[]>([
  {
    id: "1",
    name: "Salário",
    color: "#00ff00",
    type: "income",
  },
  {
    id: "2",
    name: "Aluguel",
    color: "#ff0000",
    type: "expense",
  },
]);

const showForm = ref(false);
const selectedCategory = ref<Category | undefined>();

const handleNewCategory = () => {
  selectedCategory.value = undefined;
  showForm.value = true;
};

const handleEditCategory = (category: Category) => {
  selectedCategory.value = category;
  showForm.value = true;
};

const handleDeleteCategory = (category: Category) => {
  // Em um caso real, isso seria uma chamada à API
  categories.value = categories.value.filter((c) => c.id !== category.id);
};

const handleSaveCategory = (data: CategoryFormData) => {
  // Em um caso real, isso seria uma chamada à API
  if (selectedCategory.value) {
    // Atualizar categoria existente
    const index = categories.value.findIndex(
      (c) => c.id === selectedCategory.value?.id
    );
    if (index !== -1) {
      categories.value[index] = {
        ...selectedCategory.value,
        ...data,
      };
    }
  } else {
    // Criar nova categoria
    categories.value.push({
      id: crypto.randomUUID(),
      ...data,
    });
  }
};
</script>

<template>
  <div class="flex-1 space-y-4 p-8 pt-6">
    <div class="flex items-center justify-between space-y-2">
      <h2 class="text-3xl font-bold tracking-tight">Categorias</h2>
      <Button @click="handleNewCategory">Nova Categoria</Button>
    </div>

    <CategoryTable
      :categories="categories"
      @edit="handleEditCategory"
      @delete="handleDeleteCategory"
    />

    <CategoryForm
      :is-open="showForm"
      :category="selectedCategory"
      @close="showForm = false"
      @save="handleSaveCategory"
    />
  </div>
</template>
]]>
