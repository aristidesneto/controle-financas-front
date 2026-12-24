<script setup lang="ts">
import { computed } from "vue";
import type { Transaction } from "@/types/transaction";
import type { Category } from "@/types/category";
import { formatCurrency } from "@/helpers/money";
import { formatDate } from "@/helpers/money";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Button } from "../ui/button";

const props = defineProps<{
  transactions: Transaction[];
  categories: Category[];
}>();

const categoryName = (id: string) =>
  props.categories.find((c) => c.id === id)?.name ?? "—";

const emit = defineEmits<{
  (e: "edit", transaction: Transaction): void;
  (e: "delete", transaction: Transaction): void;
}>();

const sortedTransactions = computed(() => {
  return [...props.transactions].sort((a, b) =>
    b.transaction_date.localeCompare(a.transaction_date)
  );
});
</script>

<template>
  <div>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Data</TableHead>
          <TableHead>Descrição</TableHead>
          <TableHead>Categoria</TableHead>
          <TableHead class="text-right">Valor</TableHead>
          <TableHead class="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow
          v-for="transaction in sortedTransactions"
          :key="transaction.id"
        >
          <TableCell>{{ formatDate(transaction.transaction_date) }}</TableCell>
          <TableCell>
            {{ transaction.description }}
            <span
              v-if="(transaction.installment_count ?? 0) > 1"
              class="ml-1 text-xs text-muted-foreground"
            >
              {{ transaction.installment_count }}x
            </span>
          </TableCell>
          <TableCell>{{ categoryName(transaction.category_id) }}</TableCell>
          <TableCell
            class="text-right"
            :class="
              transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
            "
          >
            {{ formatCurrency(transaction.amount) }}
          </TableCell>
          <TableCell class="text-right">
            <Button
              variant="ghost"
              size="sm"
              class="h-8 w-8 p-0"
              @click="emit('edit', transaction)"
            >
              <span class="sr-only">Editar</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="h-4 w-4"
              >
                <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                <path d="m15 5 4 4" />
              </svg>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              class="h-8 w-8 p-0"
              @click="emit('delete', transaction)"
            >
              <span class="sr-only">Deletar</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="h-4 w-4"
              >
                <path d="M3 6h18" />
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
              </svg>
            </Button>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </div>
</template>
