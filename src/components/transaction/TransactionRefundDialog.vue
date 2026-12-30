<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { RefundFormData, Transaction } from "@/types/transaction";
import { formatCents } from "@/helpers/money";
import { remainingRefundCents } from "@/helpers/transactionRefund";
import { toIsoDate } from "@/helpers/transactionOccurrences";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const props = defineProps<{
  isOpen: boolean;
  transaction: Transaction | null;
  isSaving: boolean;
  /** Erros por campo (422). Erros de campos que não estão no formulário aparecem no topo. */
  serverErrors: Record<string, string>;
  /** Erro geral da operação. */
  error: string | null;
}>();

const emit = defineEmits<{
  close: [];
  save: [data: RefundFormData];
}>();

const FORM_FIELDS = [
  "amount_cents",
  "description",
  "notes",
  "transaction_date",
  "due_date",
  "invoice_month",
  "installment_count",
];

const today = () => toIsoDate(new Date());

const amount = ref<number | undefined>(undefined);
const description = ref("");
const notes = ref("");
const transactionDate = ref(today());
const dueDate = ref(today());
const invoiceMonth = ref("");
const installmentCount = ref(1);

const isCreditCard = computed(
  () => props.transaction?.payment_method === "credit_card"
);
// Mesmo critério do formulário de lançamentos: à vista não parcela.
const installmentsAllowed = computed(
  () => props.transaction?.payment_method !== "cash"
);

const errorFor = (field: string) => props.serverErrors[field];

const generalErrors = computed(() => [
  ...(props.error ? [props.error] : []),
  ...Object.entries(props.serverErrors)
    .filter(([field]) => !FORM_FIELDS.includes(field))
    .map(([, message]) => message),
]);

const resetForm = (transaction: Transaction) => {
  amount.value = remainingRefundCents(transaction) / 100;
  description.value = `Estorno de ${transaction.description}`;
  notes.value = "";
  transactionDate.value = today();
  dueDate.value = today();
  invoiceMonth.value = "";
  installmentCount.value = 1;
};

// Campos voltam ao padrão a cada abertura: o modal fica montado entre aberturas.
watch(
  [() => props.isOpen, () => props.transaction],
  ([open, transaction]) => {
    if (open && transaction) resetForm(transaction);
  }
);

const handleSubmit = () => {
  if (props.isSaving) return;
  const data: RefundFormData = {
    amount_cents: Math.round(Number(amount.value ?? 0) * 100),
    description: description.value,
    notes: notes.value,
    transaction_date: transactionDate.value,
    installment_count: installmentsAllowed.value
      ? Number(installmentCount.value)
      : 1,
  };
  if (isCreditCard.value) {
    if (invoiceMonth.value) data.invoice_month = invoiceMonth.value;
  } else {
    data.due_date = dueDate.value;
  }
  emit("save", data);
};
</script>

<template>
  <Dialog :open="isOpen" @update:open="emit('close')">
    <DialogContent class="sm:max-w-[480px]">
      <DialogHeader>
        <DialogTitle>Estornar lançamento</DialogTitle>
        <DialogDescription>
          Registra um estorno vinculado a "{{ transaction?.description }}".
          Categoria, cartão e forma de pagamento são herdados da despesa.
        </DialogDescription>
      </DialogHeader>

      <form class="grid gap-4" @submit.prevent="handleSubmit">
        <p
          v-for="message in generalErrors"
          :key="message"
          class="text-sm text-red-500"
          role="alert"
        >
          {{ message }}
        </p>

        <div class="grid gap-2">
          <Label for="refund-amount">Valor do estorno (R$)</Label>
          <Input
            id="refund-amount"
            v-model.number="amount"
            type="number"
            step="0.01"
            min="0.01"
            :max="transaction ? remainingRefundCents(transaction) / 100 : undefined"
            required
            class="h-11"
          />
          <p v-if="errorFor('amount_cents')" class="text-sm text-red-500">
            {{ errorFor("amount_cents") }}
          </p>
          <p v-else-if="transaction" class="text-sm text-muted-foreground">
            Disponível para estorno: {{ formatCents(remainingRefundCents(transaction)) }}
          </p>
        </div>

        <div class="grid gap-2">
          <Label for="refund-description">Descrição</Label>
          <Input
            id="refund-description"
            v-model="description"
            class="h-11"
          />
          <p v-if="errorFor('description')" class="text-sm text-red-500">
            {{ errorFor("description") }}
          </p>
        </div>

        <div class="grid gap-2">
          <Label for="refund-notes">Observações</Label>
          <Input id="refund-notes" v-model="notes" class="h-11" />
          <p v-if="errorFor('notes')" class="text-sm text-red-500">
            {{ errorFor("notes") }}
          </p>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div class="grid gap-2">
            <Label for="refund-date">Data do estorno</Label>
            <Input
              id="refund-date"
              v-model="transactionDate"
              type="date"
              required
              class="h-11"
            />
            <p v-if="errorFor('transaction_date')" class="text-sm text-red-500">
              {{ errorFor("transaction_date") }}
            </p>
          </div>

          <div v-if="!isCreditCard" class="grid gap-2">
            <Label for="refund-due-date">Vencimento</Label>
            <Input
              id="refund-due-date"
              v-model="dueDate"
              type="date"
              required
              class="h-11"
            />
            <p v-if="errorFor('due_date')" class="text-sm text-red-500">
              {{ errorFor("due_date") }}
            </p>
          </div>
        </div>

        <div v-if="isCreditCard" class="grid gap-2">
          <Label for="refund-invoice-month">Fatura (mês/ano)</Label>
          <Input
            id="refund-invoice-month"
            v-model="invoiceMonth"
            type="month"
            class="h-11"
          />
          <p v-if="errorFor('invoice_month')" class="text-sm text-red-500">
            {{ errorFor("invoice_month") }}
          </p>
          <p class="text-sm text-muted-foreground">
            Vazio: a fatura é a da data do estorno.
          </p>
        </div>

        <div v-if="installmentsAllowed" class="grid gap-2">
          <Label for="refund-installments">Parcelas</Label>
          <Input
            id="refund-installments"
            v-model.number="installmentCount"
            type="number"
            min="1"
            max="360"
            step="1"
            class="h-11 sm:max-w-[50%]"
          />
          <p v-if="errorFor('installment_count')" class="text-sm text-red-500">
            {{ errorFor("installment_count") }}
          </p>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            :disabled="isSaving"
            @click="emit('close')"
          >
            Cancelar
          </Button>
          <Button type="submit" :disabled="isSaving">
            {{ isSaving ? "Salvando..." : "Registrar estorno" }}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
