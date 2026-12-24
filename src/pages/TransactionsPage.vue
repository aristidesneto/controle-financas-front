<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import type { Category } from "@/types/category";
import type { Transaction, TransactionFormData } from "@/types/transaction";
import TransactionForm from "@/components/transaction/TransactionForm.vue";
import TransactionTable from "@/components/transaction/TransactionTable.vue";
import CategoryDeleteDialog from "@/components/category/CategoryDeleteDialog.vue";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency } from "@/helpers/money";
import CardComponent from "@/components/cards/CardComponent.vue";
import CardResume from "@/components/cards/CardResume.vue";
import { CategoryService } from "@/services/categoryService";
import {
  TransactionService,
  getTransactionFieldErrors,
} from "@/services/transactionService";

const transactions = ref<Transaction[]>([]);
const categories = ref<Category[]>([]);
const isLoading = ref(false);
const error = ref<string | null>(null);

const showForm = ref(false);
const selectedTransaction = ref<Transaction | undefined>();
const formErrors = ref<Record<string, string>>({});
const isSaving = ref(false);

const showConfirmDelete = ref(false);
const transactionToDelete = ref<Transaction | null>(null);
const isDeleting = ref(false);

const currentFilter = ref<"all" | "income" | "expense">("all");

const filteredTransactions = computed(() => {
  if (currentFilter.value === "all") return transactions.value;
  return transactions.value.filter((t) => t.type === currentFilter.value);
});

const totalIncome = computed(() =>
  transactions.value
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0)
);

const totalExpense = computed(() =>
  transactions.value
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0)
);

const balance = computed(() => totalIncome.value - totalExpense.value);

async function loadData() {
  try {
    isLoading.value = true;
    error.value = null;
    [transactions.value, categories.value] = await Promise.all([
      TransactionService.getAll(),
      CategoryService.getAllWithoutPagination(),
    ]);
  } catch (err) {
    error.value = "Erro ao carregar lançamentos";
    console.error("Erro ao buscar lançamentos:", err);
  } finally {
    isLoading.value = false;
  }
}

onMounted(loadData);

const handleNewTransaction = () => {
  selectedTransaction.value = undefined;
  formErrors.value = {};
  showForm.value = true;
};

const handleEditTransaction = (transaction: Transaction) => {
  selectedTransaction.value = transaction;
  formErrors.value = {};
  showForm.value = true;
};

const handleSaveTransaction = async (data: TransactionFormData) => {
  try {
    isSaving.value = true;
    formErrors.value = {};
    if (selectedTransaction.value) {
      await TransactionService.update(selectedTransaction.value.id, data);
    } else {
      await TransactionService.create(data);
    }
    showForm.value = false;
    await loadData();
  } catch (err) {
    const fieldErrors = getTransactionFieldErrors(err);
    if (fieldErrors) {
      formErrors.value = fieldErrors;
    } else {
      error.value = "Erro ao salvar lançamento";
      showForm.value = false;
      console.error("Erro ao salvar lançamento:", err);
    }
  } finally {
    isSaving.value = false;
  }
};

const handleDeleteTransaction = (transaction: Transaction) => {
  transactionToDelete.value = transaction;
  showConfirmDelete.value = true;
};

const confirmDelete = async () => {
  if (!transactionToDelete.value) return;

  try {
    isDeleting.value = true;
    error.value = null;
    await TransactionService.delete(transactionToDelete.value.id);
    showConfirmDelete.value = false;
    await loadData();
  } catch (err) {
    error.value = "Erro ao excluir lançamento";
    console.error("Erro ao excluir lançamento:", err);
  } finally {
    isDeleting.value = false;
    transactionToDelete.value = null;
  }
};
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between space-y-2">
      <h2 class="text-3xl font-bold tracking-tight">Lançamentos</h2>
      <Button @click="handleNewTransaction">Novo Lançamento</Button>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-4 gap-4">
      <CardComponent class="col-span-3">
        <template #content>
          <div v-if="isLoading" class="flex justify-center p-4">
            <div
              class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"
            ></div>
          </div>

          <div v-else-if="error" class="p-4 text-red-500 text-center">
            {{ error }}
            <Button variant="link" class="ml-2" @click="loadData">
              Tentar novamente
            </Button>
          </div>

          <Tabs v-else v-model="currentFilter" class="space-y-4">
            <TabsList>
              <TabsTrigger value="all">Todos</TabsTrigger>
              <TabsTrigger value="income">Receitas</TabsTrigger>
              <TabsTrigger value="expense">Despesas</TabsTrigger>
            </TabsList>
            <TransactionTable
              :transactions="filteredTransactions"
              :categories="categories"
              @edit="handleEditTransaction"
              @delete="handleDeleteTransaction"
            />
          </Tabs>
        </template>
      </CardComponent>

      <div class="col-span-1 space-y-4">
        <CardResume
          title="Total Receita"
          :content="formatCurrency(totalIncome)"
        />
        <CardResume
          title="Total Despesas"
          :content="formatCurrency(totalExpense)"
        />
        <CardResume title="Saldo" :content="formatCurrency(balance)" />
      </div>
    </div>

    <TransactionForm
      :is-open="showForm"
      :transaction="selectedTransaction"
      :categories="categories"
      :server-errors="formErrors"
      :is-saving="isSaving"
      @close="showForm = false"
      @save="handleSaveTransaction"
    />

    <CategoryDeleteDialog
      :is-open="showConfirmDelete"
      title="Excluir Lançamento"
      :description="`Tem certeza que deseja excluir o lançamento '${transactionToDelete?.description}'? Esta ação não pode ser desfeita.`"
      @close="showConfirmDelete = false"
      @confirm="confirmDelete"
      :is-loading="isDeleting"
    />
  </div>
</template>
