<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { Category } from "@/types/category";
import type { CreditCard } from "@/types/creditCard";
import type {
  PaymentMethod,
  RecurrenceFrequency,
  Transaction,
  TransactionFormData,
  TransactionFormType,
} from "@/types/transaction";
import {
  paymentMethodLabels,
  recurrenceFrequencyLabels,
} from "@/types/transaction";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

const props = defineProps<{
  isOpen: boolean;
  transaction?: Transaction;
  categories: Category[];
  creditCards: CreditCard[];
  serverErrors: Record<string, string>;
  isSaving?: boolean;
  lockedCreditCard?: { creditCardId: string; invoiceMonth: string };
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (
    e: "save",
    data: TransactionFormData,
    paidChange: { paidDate: string | null } | null
  ): void;
}>();

const MAX_INSTALLMENTS = 360;
const today = () => new Date().toISOString().split("T")[0];

const type = ref<TransactionFormType>("expense");
const categoryId = ref("");
const amount = ref<number | undefined>(undefined);
const description = ref("");
const notes = ref("");
const paymentMethod = ref<PaymentMethod>("pix");
const creditCardId = ref("");
const invoiceMonth = ref("");
const creditCardMissing = ref(false);
const transactionDate = ref(today());
const dueDate = ref(today());
const isInstallment = ref(false);
const installmentCount = ref(2);
const isRecurring = ref(false);
const frequency = ref<RecurrenceFrequency>("monthly");
const recurrenceEnd = ref("");
const isPaid = ref(false);
const paidDate = ref(today());

const paymentOptions = Object.entries(paymentMethodLabels) as [
  PaymentMethod,
  string,
][];

const frequencyOptions = Object.entries(recurrenceFrequencyLabels) as [
  RecurrenceFrequency,
  string,
][];

const availableCategories = computed(() =>
  props.categories.filter((c) => c.type === type.value)
);

const installmentsAllowed = computed(() => paymentMethod.value !== "cash");

const isCreditCard = computed(() => paymentMethod.value === "credit_card");

// Lançamento existente mantém a recorrência: o servidor não aceita mudar is_recurring na edição.
const isEditing = computed(() => !!props.transaction);

// Com estornos, o servidor rejeita qualquer alteração de valor (PUT, 422 em amount_cents); o campo fica travado.
const isAmountLocked = computed(() => (props.transaction?.refunded_cents ?? 0) > 0);

// Novo lançamento aberto pela tela do cartão: cartão, fatura, forma de pagamento e tipo são fixos.
const isLocked = computed(() => !isEditing.value && !!props.lockedCreditCard);

// Pagamento à vista é uma parcela só, gravada pelo PATCH da parcela 1. Parcelado tem status por parcela, fora deste formulário.
const paymentStatusAvailable = computed(
  () => !(isInstallment.value && installmentsAllowed.value)
);
const originalPaid = computed(
  () => props.transaction?.installments[0]?.paid_date?.slice(0, 10) ?? null
);

const errorFor = (field: string) => props.serverErrors[field];

function resetForm() {
  const t = props.transaction;
  type.value = t && t.type !== "refund" ? t.type : "expense";
  categoryId.value = t?.category_id ?? "";
  amount.value = t ? t.amount_cents / 100 : undefined;
  description.value = t?.description ?? "";
  notes.value = t?.notes ?? "";
  paymentMethod.value = t?.payment_method ?? "pix";
  creditCardId.value = t?.credit_card_id ?? "";
  invoiceMonth.value = t?.invoice_month ?? "";
  creditCardMissing.value = false;
  transactionDate.value = t?.transaction_date.slice(0, 10) ?? today();
  dueDate.value = t?.due_date.slice(0, 10) ?? transactionDate.value;
  isInstallment.value = (t?.installment_count ?? 0) > 1;
  installmentCount.value = isInstallment.value ? t!.installment_count! : 2;
  isRecurring.value = t?.is_recurring ?? false;
  frequency.value = "monthly";
  recurrenceEnd.value = t?.recurrence_end?.slice(0, 10) ?? "";
  isPaid.value = originalPaid.value !== null;
  paidDate.value = originalPaid.value ?? today();

  if (props.lockedCreditCard && !t) {
    type.value = "expense";
    paymentMethod.value = "credit_card";
    creditCardId.value = props.lockedCreditCard.creditCardId;
    invoiceMonth.value = props.lockedCreditCard.invoiceMonth;
    isRecurring.value = false;
  }
}

watch(
  () => [props.isOpen, props.transaction],
  ([open]) => {
    if (open) resetForm();
  }
);

// Categoria precisa ser do mesmo tipo do lançamento.
watch(type, () => {
  if (!availableCategories.value.some((c) => c.id === categoryId.value)) {
    categoryId.value = "";
  }
});

// Recorrência na criação não aceita parcelas nem fatura informada; o servidor calcula cada ocorrência.
watch(isRecurring, (recurring) => {
  if (!recurring || isEditing.value) return;
  isInstallment.value = false;
  invoiceMonth.value = "";
});

// Pagamento em dinheiro não aceita parcelas.
watch(paymentMethod, (method) => {
  if (method === "cash") isInstallment.value = false;
  // Cartão só existe com credit_card; o backend rejeita credit_card_id nas demais formas.
  if (method !== "credit_card") {
    creditCardId.value = "";
    invoiceMonth.value = "";
  }
});

const handleSubmit = () => {
  creditCardMissing.value = isCreditCard.value && !creditCardId.value;
  if (creditCardMissing.value) return;

  // Pagamento é gravado na parcela (PATCH), não no PUT do lançamento.
  const newPaid = isPaid.value ? paidDate.value : null;
  const paidChange =
    paymentStatusAvailable.value && newPaid !== originalPaid.value
      ? { paidDate: newPaid }
      : null;

  emit("save", {
    category_id: categoryId.value,
    type: type.value,
    amount_cents: Math.round(Number(amount.value ?? 0) * 100),
    description: description.value,
    notes: notes.value,
    payment_method: paymentMethod.value,
    transaction_date: transactionDate.value,
    installment_count:
      isInstallment.value && installmentsAllowed.value
        ? Number(installmentCount.value)
        : 0,
    is_recurring: isRecurring.value,
    ...(isRecurring.value && recurrenceEnd.value
      ? { recurrence_end: recurrenceEnd.value }
      : {}),
    // Com cartão, o servidor calcula vencimento e fatura; as chaves são omitidas nas demais formas.
    ...(isCreditCard.value
      ? {
          credit_card_id: creditCardId.value,
          ...(invoiceMonth.value ? { invoice_month: invoiceMonth.value } : {}),
        }
      : { due_date: dueDate.value }),
  }, paidChange);
};
</script>

<template>
  <Dialog :open="isOpen" @update:open="emit('close')">
    <DialogContent
      class="flex max-h-[92dvh] w-full max-w-none flex-col gap-0 overflow-hidden rounded-t-xl rounded-b-none p-0 top-auto bottom-0 left-0 translate-x-0 translate-y-0 sm:top-[50%] sm:bottom-auto sm:left-[50%] sm:max-h-[90dvh] sm:max-w-[480px] sm:translate-x-[-50%] sm:translate-y-[-50%] sm:rounded-lg"
    >
      <DialogHeader class="border-b px-6 py-4 pr-12">
        <DialogTitle>{{ transaction ? "Editar" : "Novo" }} Lançamento</DialogTitle>
      </DialogHeader>

      <form class="flex min-h-0 flex-1 flex-col" @submit.prevent="handleSubmit">
        <div
          class="grid min-h-0 flex-1 content-start gap-6 overflow-y-auto px-6 py-5"
        >
          <section class="grid gap-4">
            <div
              role="group"
              aria-label="Tipo de lançamento"
              class="grid grid-cols-2 gap-2"
            >
              <Button
                type="button"
                :variant="type === 'income' ? 'default' : 'outline'"
                :aria-pressed="type === 'income'"
                class="h-11"
                :disabled="isEditing || isLocked"
                @click="type = 'income'"
              >
                Receita
              </Button>
              <Button
                type="button"
                :variant="type === 'expense' ? 'default' : 'outline'"
                :aria-pressed="type === 'expense'"
                class="h-11"
                :disabled="isEditing || isLocked"
                @click="type = 'expense'"
              >
                Despesa
              </Button>
            </div>
            <p v-if="errorFor('type')" class="text-sm text-red-500">
              {{ errorFor("type") }}
            </p>

            <div class="grid gap-2">
              <Label for="amount">Valor</Label>
              <div class="relative">
                <span
                  class="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground"
                >
                  R$
                </span>
                <Input
                  id="amount"
                  v-model.number="amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0,00"
                  class="h-12 pl-10 text-xl font-semibold"
                  :disabled="isAmountLocked"
                />
              </div>
              <p v-if="isAmountLocked" class="text-sm text-muted-foreground">
                Com estornos, o valor não pode ser alterado. Remova os estornos para corrigi-lo.
              </p>
              <p v-if="errorFor('amount_cents')" class="text-sm text-red-500">
                {{ errorFor("amount_cents") }}
              </p>
            </div>

            <div class="grid gap-2">
              <Label for="description">Descrição</Label>
              <Input
                id="description"
                v-model="description"
                autocomplete="off"
                placeholder="Ex.: Mercado, aluguel, salário"
                class="h-11"
              />
              <p v-if="errorFor('description')" class="text-sm text-red-500">
                {{ errorFor("description") }}
              </p>
            </div>
          </section>

          <section class="grid gap-4 sm:grid-cols-2">
            <div class="grid gap-2">
              <Label for="category">Categoria</Label>
              <Select v-model="categoryId">
                <SelectTrigger id="category" class="w-full">
                  <SelectValue placeholder="Selecione a categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    v-for="category in availableCategories"
                    :key="category.id"
                    :value="category.id"
                  >
                    {{ category.name }}
                  </SelectItem>
                </SelectContent>
              </Select>
              <p v-if="errorFor('category_id')" class="text-sm text-red-500">
                {{ errorFor("category_id") }}
              </p>
            </div>

            <div class="grid gap-2">
              <Label for="payment_method">Forma de pagamento</Label>
              <Select v-model="paymentMethod" :disabled="isLocked">
                <SelectTrigger id="payment_method" class="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    v-for="[value, label] in paymentOptions"
                    :key="value"
                    :value="value"
                  >
                    {{ label }}
                  </SelectItem>
                </SelectContent>
              </Select>
              <p v-if="errorFor('payment_method')" class="text-sm text-red-500">
                {{ errorFor("payment_method") }}
              </p>
            </div>
          </section>

          <section
            v-if="isCreditCard"
            class="grid gap-4 rounded-lg border bg-muted/40 p-4"
          >
            <div class="grid gap-2">
              <Label for="credit_card">Cartão</Label>
              <Select v-model="creditCardId" :disabled="isLocked">
                <SelectTrigger id="credit_card" class="w-full">
                  <SelectValue placeholder="Selecione o cartão" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    v-for="card in creditCards"
                    :key="card.id"
                    :value="card.id"
                  >
                    {{ card.name }}
                  </SelectItem>
                </SelectContent>
              </Select>
              <p
                v-if="creditCardMissing || errorFor('credit_card_id')"
                class="text-sm text-red-500"
              >
                {{ errorFor("credit_card_id") ?? "Selecione um cartão" }}
              </p>
            </div>

            <div
              v-if="!isRecurring || isEditing"
              class="grid gap-2"
            >
              <Label for="invoice_month">Fatura (mês/ano)</Label>
              <Input
                id="invoice_month"
                v-model="invoiceMonth"
                type="month"
                class="h-11"
              />
              <p v-if="errorFor('invoice_month')" class="text-sm text-red-500">
                {{ errorFor("invoice_month") }}
              </p>
              <p class="text-sm text-muted-foreground">
                Vazio: a fatura é a da data da compra. O vencimento é calculado
                pelo cartão ao salvar.
              </p>
            </div>
          </section>

          <section class="grid gap-4 sm:grid-cols-2">
            <div class="grid gap-2">
              <Label for="transaction_date">Data</Label>
              <Input
                id="transaction_date"
                v-model="transactionDate"
                type="date"
                class="h-11"
              />
              <p
                v-if="errorFor('transaction_date')"
                class="text-sm text-red-500"
              >
                {{ errorFor("transaction_date") }}
              </p>
            </div>

            <div v-if="!isCreditCard" class="grid gap-2">
              <Label for="due_date">Vencimento</Label>
              <Input id="due_date" v-model="dueDate" type="date" class="h-11" />
              <p v-if="errorFor('due_date')" class="text-sm text-red-500">
                {{ errorFor("due_date") }}
              </p>
            </div>
          </section>

          <section v-if="paymentStatusAvailable" class="grid gap-3">
            <label
              for="paid"
              class="flex min-h-11 items-center gap-3 text-sm font-medium"
            >
              <input
                id="paid"
                v-model="isPaid"
                type="checkbox"
                class="size-5"
              />
              Pago
            </label>
            <p v-if="isCreditCard" class="text-sm text-muted-foreground">
              Com cartão, marcar como pago vale para a fatura inteira.
            </p>
            <div v-if="isPaid" class="grid gap-2 sm:max-w-[50%]">
              <Label for="paid_date">Data do pagamento</Label>
              <Input
                id="paid_date"
                v-model="paidDate"
                type="date"
                required
                class="h-11"
              />
            </div>
          </section>
          <p
            v-else-if="isEditing"
            class="text-sm text-muted-foreground"
          >
            Lançamento parcelado: o status de pagamento não é editado aqui.
          </p>

          <section class="grid gap-3">
            <label
              for="installment"
              class="flex min-h-11 items-center gap-3 text-sm font-medium"
            >
              <input
                id="installment"
                v-model="isInstallment"
                type="checkbox"
                class="size-5"
                :disabled="!installmentsAllowed || isRecurring"
              />
              Parcelado
            </label>
            <div
              v-if="isInstallment && installmentsAllowed"
              class="grid gap-2 sm:max-w-[50%]"
            >
              <Label for="installment_count">Número de parcelas</Label>
              <Input
                id="installment_count"
                v-model.number="installmentCount"
                type="number"
                inputmode="numeric"
                min="2"
                :max="MAX_INSTALLMENTS"
                class="h-11"
              />
            </div>
            <p v-if="errorFor('installment_count')" class="text-sm text-red-500">
              {{ errorFor("installment_count") }}
            </p>
          </section>

          <section v-if="!isLocked" class="grid gap-3">
            <label
              for="is_recurring"
              class="flex min-h-11 items-center gap-3 text-sm font-medium"
            >
              <input
                id="is_recurring"
                v-model="isRecurring"
                type="checkbox"
                class="size-5"
                :disabled="isEditing"
              />
              Recorrente
            </label>
            <div v-if="isRecurring" class="grid gap-4 sm:grid-cols-2">
              <div v-if="!isEditing" class="grid gap-2">
                <Label for="frequency">Frequência</Label>
                <Select v-model="frequency">
                  <SelectTrigger id="frequency" class="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      v-for="[value, label] in frequencyOptions"
                      :key="value"
                      :value="value"
                    >
                      {{ label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="grid gap-2">
                <Label for="recurrence_end">Término (opcional)</Label>
                <Input
                  id="recurrence_end"
                  v-model="recurrenceEnd"
                  type="date"
                  :min="transactionDate"
                  :disabled="isEditing"
                  class="h-11"
                />
                <p
                  v-if="errorFor('recurrence_end')"
                  class="text-sm text-red-500"
                >
                  {{ errorFor("recurrence_end") }}
                </p>
              </div>
            </div>
            <p v-if="isRecurring && isEditing" class="text-sm text-muted-foreground">
              Edição altera só esta ocorrência; frequência e término são fixados na criação.
            </p>
            <p v-else-if="isRecurring" class="text-sm text-muted-foreground">
              Sem término, a série tem 60 ocorrências.
            </p>
          </section>

          <div class="grid gap-2">
            <Label for="notes">Observações</Label>
            <Input
              id="notes"
              v-model="notes"
              autocomplete="off"
              placeholder="Observações (opcional)"
              class="h-11"
            />
          </div>
        </div>

        <DialogFooter class="border-t px-6 py-4">
          <Button
            type="button"
            variant="outline"
            class="h-11 w-full sm:w-auto"
            @click="emit('close')"
          >
            Cancelar
          </Button>
          <Button type="submit" class="h-11 w-full sm:w-auto" :disabled="isSaving">
            {{ isSaving ? "Salvando..." : transaction ? "Salvar" : "Adicionar" }}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
