<script setup lang="ts">
import type { Transaction } from "@/types/transaction";
import type { Category } from "@/types/category";
import {
  occurrenceStatus,
  toIsoDate,
  type OccurrenceStatus,
  type TransactionOccurrence,
} from "@/helpers/transactionOccurrences";
import { formatCents } from "@/helpers/money";
import { formatDate } from "@/helpers/money";
import { canRefundTransaction } from "@/helpers/transactionRefund";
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
  occurrences: TransactionOccurrence[];
  categories: Category[];
}>();

const categoryName = (id: string) =>
  props.categories.find((c) => c.id === id)?.name ?? "—";

const emit = defineEmits<{
  (e: "details", transaction: Transaction): void;
  (e: "edit", transaction: Transaction): void;
  (e: "delete", transaction: Transaction): void;
  (e: "refund", transaction: Transaction): void;
}>();

const today = toIsoDate(new Date());

const statusLabels: Record<OccurrenceStatus, string> = {
  pago: "Pago",
  vencido: "Vencido",
  aberto: "Aberto",
};

const statusClasses: Record<OccurrenceStatus, string> = {
  pago: "text-green-600",
  vencido: "text-red-600",
  aberto: "text-muted-foreground",
};

</script>

<template>
  <div>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Vencimento</TableHead>
          <TableHead>Descrição</TableHead>
          <TableHead>Categoria</TableHead>
          <TableHead class="text-right">Valor</TableHead>
          <TableHead>Status</TableHead>
          <TableHead class="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-if="occurrences.length === 0">
          <TableCell colspan="6" class="text-center text-muted-foreground">
            Nenhum lançamento encontrado.
          </TableCell>
        </TableRow>
        <TableRow
          v-for="occurrence in occurrences"
          :key="occurrence.key"
        >
          <TableCell>{{ formatDate(occurrence.dueDate) }}</TableCell>
          <TableCell>
            {{ occurrence.transaction.description }}
            <span
              v-if="occurrence.transaction.type === 'refund'"
              class="ml-2 inline-flex items-center rounded-full border border-green-600/30 bg-green-600/10 px-2 py-0.5 text-xs font-medium text-green-600"
            >
              Estorno
            </span>
            <span
              v-if="(occurrence.transaction.installment_count ?? 0) > 1"
              class="ml-1 text-xs text-muted-foreground"
            >
              {{ occurrence.installment.number }}/{{
                occurrence.transaction.installment_count
              }}
            </span>
            <span
              v-if="occurrence.transaction.is_recurring"
              class="ml-1 text-xs text-muted-foreground"
            >
              Recorrente
            </span>
            <span
              v-if="occurrence.transaction.payment_method === 'credit_card'"
              class="ml-2 inline-flex items-center rounded-full border border-blue-600/30 bg-blue-600/10 px-2 py-0.5 text-xs font-medium text-blue-600"
            >
              Cartão
            </span>
          </TableCell>
          <TableCell>{{
            categoryName(occurrence.transaction.category_id)
          }}</TableCell>
          <TableCell
            class="text-right"
            :class="
              occurrence.transaction.type === 'expense'
                ? 'text-red-600'
                : 'text-green-600'
            "
          >
            {{ occurrence.transaction.type === 'refund' ? '−' : '' }}{{ formatCents(occurrence.amountCents) }}
          </TableCell>
          <TableCell
            :class="statusClasses[occurrenceStatus(occurrence, today)]"
          >
            {{ statusLabels[occurrenceStatus(occurrence, today)] }}
          </TableCell>
          <TableCell class="text-right">
            <Button
              variant="outline"
              size="sm"
              class="mr-1"
              @click="emit('details', occurrence.transaction)"
            >
              Ver detalhes
            </Button>
            <Button
              v-if="canRefundTransaction(occurrence.transaction)"
              variant="outline"
              size="sm"
              class="mr-1"
              @click="emit('refund', occurrence.transaction)"
            >
              Estornar
            </Button>
            <Button
              variant="ghost"
              size="sm"
              class="h-8 w-8 p-0"
              v-if="occurrence.transaction.type !== 'refund'"
              @click="emit('edit', occurrence.transaction)"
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
              @click="emit('delete', occurrence.transaction)"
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
