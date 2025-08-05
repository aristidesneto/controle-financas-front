<script setup lang="ts">
import { ref, computed } from "vue";
import type { Transaction, TransactionFormData } from "@/types/transaction";
import TransactionForm from "@/components/transaction/TransactionForm.vue";
import TransactionTable from "@/components/transaction/TransactionTable.vue";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { formatCurrency } from "@/helpers/money";

// Em um caso real, isso viria de uma API
const transactions = ref<Transaction[]>([
  {
    id: "1",
    description: "Salário",
    amount: 5000,
    type: "income",
    category: "Salário",
    date: "2023-08-01",
  },
  {
    id: "2",
    description: "Aluguel",
    amount: 1500,
    type: "expense",
    category: "Moradia",
    date: "2023-08-02",
  },
  {
    id: "3",
    description: "Aluguel",
    amount: 2500,
    type: "expense",
    category: "Moradia",
    date: "2023-08-02",
  },
]);

const showForm = ref(false);
const selectedTransaction = ref<Transaction | undefined>();
const currentFilter = ref<"all" | "income" | "expense">("all");

const filteredTransactions = computed(() => {
  if (currentFilter.value === "all") return transactions.value;
  return transactions.value.filter((t) => t.type === currentFilter.value);
});

const handleNewTransaction = () => {
  selectedTransaction.value = undefined;
  showForm.value = true;
};

const handleEditTransaction = (transaction: Transaction) => {
  selectedTransaction.value = transaction;
  showForm.value = true;
};

const handleDeleteTransaction = (transaction: Transaction) => {
  // Em um caso real, isso seria uma chamada à API
  transactions.value = transactions.value.filter(
    (t) => t.id !== transaction.id
  );
};

const handleSaveTransaction = (data: TransactionFormData) => {
  // Em um caso real, isso seria uma chamada à API
  if (selectedTransaction.value) {
    // Atualizar transação existente
    const index = transactions.value.findIndex(
      (t) => t.id === selectedTransaction.value?.id
    );
    if (index !== -1) {
      transactions.value[index] = {
        ...selectedTransaction.value,
        ...data,
      };
    }
  } else {
    // Criar nova transação
    transactions.value.push({
      id: crypto.randomUUID(),
      ...data,
    });
  }
};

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
</script>

<template>
  <div class="flex-1 space-y-4 p-8 pt-6">
    <div class="flex items-center justify-between space-y-2">
      <h2 class="text-3xl font-bold tracking-tight">Lançamentos</h2>
      <Button @click="handleNewTransaction">Novo Lançamento</Button>
    </div>

    <div class="grid gap-4">
      <Alert>
        <AlertTitle>Resumo</AlertTitle>
        <AlertDescription class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <div class="text-sm font-medium">Receitas</div>
            <div class="text-2xl font-bold text-green-600">
              {{ formatCurrency(totalIncome) }}
            </div>
          </div>
          <div>
            <div class="text-sm font-medium">Despesas</div>
            <div class="text-2xl font-bold text-red-600">
              {{ formatCurrency(totalExpense) }}
            </div>
          </div>
          <div>
            <div class="text-sm font-medium">Saldo</div>
            <div
              class="text-2xl font-bold"
              :class="balance >= 0 ? 'text-green-600' : 'text-red-600'"
            >
              {{ formatCurrency(balance) }}
            </div>
          </div>
        </AlertDescription>
      </Alert>

      <Tabs v-model="currentFilter" class="space-y-4">
        <TabsList>
          <TabsTrigger value="all">Todos</TabsTrigger>
          <TabsTrigger value="income">Receitas</TabsTrigger>
          <TabsTrigger value="expense">Despesas</TabsTrigger>
        </TabsList>
        <TabsContent value="all" class="space-y-4">
          <TransactionTable
            :transactions="filteredTransactions"
            @edit="handleEditTransaction"
            @delete="handleDeleteTransaction"
          />
        </TabsContent>
        <TabsContent value="income" class="space-y-4">
          <TransactionTable
            :transactions="filteredTransactions"
            @edit="handleEditTransaction"
            @delete="handleDeleteTransaction"
          />
        </TabsContent>
        <TabsContent value="expense" class="space-y-4">
          <TransactionTable
            :transactions="filteredTransactions"
            @edit="handleEditTransaction"
            @delete="handleDeleteTransaction"
          />
        </TabsContent>
      </Tabs>
    </div>

    <TransactionForm
      :is-open="showForm"
      :transaction="selectedTransaction"
      @close="showForm = false"
      @save="handleSaveTransaction"
    />
  </div>
</template>
