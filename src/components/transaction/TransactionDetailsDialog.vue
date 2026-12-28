<script setup lang="ts">
import { computed } from "vue";
import type { Category } from "@/types/category";
import type { Transaction } from "@/types/transaction";
import { paymentMethodLabels } from "@/types/transaction";
import { formatCents, formatDate } from "@/helpers/money";
import { formatMonthKey } from "@/helpers/month";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const props = defineProps<{
  isOpen: boolean;
  transaction: Transaction | null;
  categories: Category[];
}>();

const emit = defineEmits<{
  close: [];
}>();

const categoryName = computed(
  () =>
    props.categories.find((c) => c.id === props.transaction?.category_id)
      ?.name ?? "—"
);

const statusLabel = (paidDate: string | null | undefined) =>
  paidDate ? `Paga em ${formatDate(paidDate)}` : "Em aberto";

const paymentStatus = computed(() => {
  const installments = props.transaction?.installments ?? [];
  if (installments.length <= 1) return statusLabel(installments[0]?.paid_date);
  const paid = installments.filter((i) => i.paid_date).length;
  return `${paid} de ${installments.length} parcelas pagas`;
});
</script>

<template>
  <Dialog :open="isOpen" @update:open="emit('close')">
    <DialogContent class="sm:max-w-[560px]">
      <template v-if="transaction">
        <DialogHeader>
          <DialogTitle>{{ transaction.description }}</DialogTitle>
          <DialogDescription>{{ categoryName }}</DialogDescription>
        </DialogHeader>

        <dl class="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
          <div>
            <dt class="text-muted-foreground">Tipo</dt>
            <dd>{{ transaction.type === "income" ? "Receita" : "Despesa" }}</dd>
          </div>
          <div>
            <dt class="text-muted-foreground">Valor total</dt>
            <dd>{{ formatCents(transaction.amount_cents) }}</dd>
          </div>
          <div>
            <dt class="text-muted-foreground">Forma de pagamento</dt>
            <dd>{{ paymentMethodLabels[transaction.payment_method] }}</dd>
          </div>
          <div>
            <dt class="text-muted-foreground">Situação</dt>
            <dd>{{ paymentStatus }}</dd>
          </div>
          <div>
            <dt class="text-muted-foreground">Data do lançamento</dt>
            <dd>{{ formatDate(transaction.transaction_date) }}</dd>
          </div>
          <div>
            <dt class="text-muted-foreground">Vencimento</dt>
            <dd>{{ formatDate(transaction.due_date) }}</dd>
          </div>
          <div v-if="transaction.invoice_month">
            <dt class="text-muted-foreground">Fatura</dt>
            <dd>{{ formatMonthKey(transaction.invoice_month) }}</dd>
          </div>
          <div v-if="transaction.notes" class="col-span-2">
            <dt class="text-muted-foreground">Observações</dt>
            <dd class="whitespace-pre-line">{{ transaction.notes }}</dd>
          </div>
        </dl>

        <section v-if="(transaction.installment_count ?? 0) > 1" class="space-y-2">
          <h3 class="text-sm font-medium">
            Parcelas ({{ transaction.installments.length }})
          </h3>
          <div class="max-h-[40vh] overflow-y-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Parcela</TableHead>
                  <TableHead>Vencimento</TableHead>
                  <TableHead v-if="transaction.payment_method === 'credit_card'">
                    Fatura
                  </TableHead>
                  <TableHead class="text-right">Valor</TableHead>
                  <TableHead>Situação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow
                  v-for="installment in transaction.installments"
                  :key="installment.number"
                >
                  <TableCell>
                    {{ installment.number }}/{{ transaction.installment_count }}
                  </TableCell>
                  <TableCell>{{ formatDate(installment.due_date) }}</TableCell>
                  <TableCell v-if="transaction.payment_method === 'credit_card'">
                    {{ installment.invoice_month ? formatMonthKey(installment.invoice_month) : "—" }}
                  </TableCell>
                  <TableCell class="text-right">
                    {{ formatCents(installment.amount_cents) }}
                  </TableCell>
                  <TableCell>{{ statusLabel(installment.paid_date) }}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </section>
      </template>
    </DialogContent>
  </Dialog>
</template>
