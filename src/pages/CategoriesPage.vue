<script setup lang="ts">
import { onMounted, ref } from "vue";
import type { Category, CategoryFormData } from "@/types/category";
import CategoryForm from "@/components/category/CategoryForm.vue";
import CategoryTable from "@/components/category/CategoryTable.vue";
import { Button } from "@/components/ui/button";
import CardComponent from "@/components/cards/CardComponent.vue";
import CategoryDeleteDialog from "@/components/category/CategoryDeleteDialog.vue";
import { CategoryService } from "@/services";

const categories = ref<Category[]>([]);
const isLoading = ref(false);
const error = ref<string | null>(null);

onMounted(() => {
  getCategories();
});

async function getCategories() {
  try {
    isLoading.value = true;
    error.value = null;
    const response = await CategoryService.getAllWithoutPagination();
    categories.value = response;
  } catch (err) {
    error.value = "Erro ao carregar categorias";
    console.error("Erro ao buscar categorias:", err);
  } finally {
    isLoading.value = false;
  }
}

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

const showConfirmDelete = ref(false);
const categoryToDelete = ref<Category | null>(null);
const isDeleting = ref(false);

const handleDeleteCategory = (category: Category) => {
  categoryToDelete.value = category;
  showConfirmDelete.value = true;
};

const confirmDelete = async () => {
  if (!categoryToDelete.value) return;

  try {
    isDeleting.value = true;
    error.value = null;
    await CategoryService.delete(categoryToDelete.value.id);
    await getCategories();
    showConfirmDelete.value = false;
  } catch (err) {
    error.value = "Erro ao excluir categoria";
    console.error("Erro ao excluir categoria:", err);
  } finally {
    isDeleting.value = false;
    categoryToDelete.value = null;
  }
};
const handleSaveCategory = async (data: CategoryFormData) => {
  if (selectedCategory.value) {
    await CategoryService.update(selectedCategory.value.id, {
      user_id: data.user_id,
      name: data.name,
      color: data.color,
      type: data.type,
    });
    await getCategories();
  } else {
    await CategoryService.create({
      user_id: data.user_id,
      name: data.name,
      color: data.color,
      type: data.type,
    });
    await getCategories();
  }
};
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between space-y-2">
      <h2 class="text-3xl font-bold tracking-tight">Categorias</h2>
      <Button @click="handleNewCategory">Nova Categoria</Button>
    </div>

    <CardComponent>
      <template #content>
        <div v-if="isLoading" class="flex justify-center p-4">
          <div
            class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"
          ></div>
        </div>

        <div v-else-if="error" class="p-4 text-red-500 text-center">
          {{ error }}
          <Button variant="link" class="ml-2" @click="getCategories">
            Tentar novamente
          </Button>
        </div>

        <CategoryTable
          v-else
          :categories="categories"
          @edit="handleEditCategory"
          @delete="handleDeleteCategory"
        />
      </template>
    </CardComponent>

    <CategoryForm
      :is-open="showForm"
      :category="selectedCategory"
      @close="showForm = false"
      @save="handleSaveCategory"
    />

    <CategoryDeleteDialog
      :is-open="showConfirmDelete"
      title="Excluir Categoria"
      :description="`Tem certeza que deseja excluir a categoria '${categoryToDelete?.name}'? Esta ação não pode ser desfeita.`"
      @close="showConfirmDelete = false"
      @confirm="confirmDelete"
      :is-loading="isDeleting"
    />
  </div>
</template>
