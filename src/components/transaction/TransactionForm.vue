<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { Category } from "@/types/category";
import type {
  PaymentMethod,
  Transaction,
  TransactionFormData,
  TransactionType,
} from "@/types/transaction";
import { paymentMethodLabels } from "@/types/transaction";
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
  serverErrors: Record<string, string>;
  isSaving?: boolean;
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "save", data: TransactionFormData): void;
}>();

const MAX_INSTALLMENTS = 360;
const today = () => new Date().toISOString().split("T")[0];

const type = ref<TransactionType>("expense");
const categoryId = ref("");
const amount = ref<number | undefined>(undefined);
const description = ref("");
const notes = ref("");
const paymentMethod = ref<PaymentMethod>("pix");
const transactionDate = ref(today());
const dueDate = ref(today());
const isInstallment = ref(false);
const installmentCount = ref(2);

const paymentOptions = Object.entries(paymentMethodLabels) as [
  PaymentMethod,
  string,
][];

const availableCategories = computed(() =>
  props.categories.filter((c) => c.type === type.value)
);

const installmentsAllowed = computed(() => paymentMethod.value !== "cash");

const errorFor = (field: string) => props.serverErrors[field];

function resetForm() {
  const t = props.transaction;
  type.value = t?.type ?? "expense";
  categoryId.value = t?.category_id ?? "";
  amount.value = t?.amount;
  description.value = t?.description ?? "";
  notes.value = t?.notes ?? "";
  paymentMethod.value = t?.payment_method ?? "pix";
  transactionDate.value = t?.transaction_date.slice(0, 10) ?? today();
  dueDate.value = t?.due_date.slice(0, 10) ?? transactionDate.value;
  isInstallment.value = (t?.installment_count ?? 0) > 1;
  installmentCount.value = isInstallment.value ? t!.installment_count! : 2;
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

// Pagamento em dinheiro não aceita parcelas.
watch(paymentMethod, (method) => {
  if (method === "cash") isInstallment.value = false;
});

const handleSubmit = () => {
  const category = props.categories.find((c) => c.id === categoryId.value);
  emit("save", {
    user_id: category?.user_id ?? props.transaction?.user_id ?? "",
    category_id: categoryId.value,
    type: type.value,
    amount: Number(amount.value ?? 0),
    description: description.value,
    notes: notes.value,
    payment_method: paymentMethod.value,
    transaction_date: transactionDate.value,
    due_date: dueDate.value,
    installment_count:
      isInstallment.value && installmentsAllowed.value
        ? Number(installmentCount.value)
        : 0,
  });
};
</script>

<template>
  <Dialog :open="isOpen" @update:open="emit('close')">
    <DialogContent class="sm:max-w-[480px]">
      <DialogHeader>
        <DialogTitle>{{ transaction ? "Editar" : "Novo" }} Lançamento</DialogTitle>
      </DialogHeader>

      <form class="grid gap-4 py-4" @submit.prevent="handleSubmit">
        <div class="grid gap-2">
          <Label for="type">Tipo</Label>
          <Select v-model="type">
            <SelectTrigger id="type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="income">Receita</SelectItem>
              <SelectItem value="expense">Despesa</SelectItem>
            </SelectContent>
          </Select>
          <p v-if="errorFor('type')" class="text-sm text-red-500">
            {{ errorFor("type") }}
          </p>
        </div>

        <div class="grid gap-2">
          <Label for="description">Descrição</Label>
          <Input
            id="description"
            v-model="description"
            placeholder="Digite a descrição"
          />
          <p v-if="errorFor('description')" class="text-sm text-red-500">
            {{ errorFor("description") }}
          </p>
        </div>

        <div class="grid gap-2">
          <Label for="amount">Valor</Label>
          <Input
            id="amount"
            v-model.number="amount"
            type="number"
            step="0.01"
            min="0"
            placeholder="0,00"
          />
          <p v-if="errorFor('amount')" class="text-sm text-red-500">
            {{ errorFor("amount") }}
          </p>
        </div>

        <div class="grid gap-2">
          <Label for="category">Categoria</Label>
          <Select v-model="categoryId">
            <SelectTrigger id="category">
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
          <Select v-model="paymentMethod">
            <SelectTrigger id="payment_method">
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

        <div class="grid grid-cols-2 gap-4">
          <div class="grid gap-2">
            <Label for="transaction_date">Data</Label>
            <Input id="transaction_date" v-model="transactionDate" type="date" />
            <p v-if="errorFor('transaction_date')" class="text-sm text-red-500">
              {{ errorFor("transaction_date") }}
            </p>
          </div>
          <div class="grid gap-2">
            <Label for="due_date">Vencimento</Label>
            <Input id="due_date" v-model="dueDate" type="date" />
            <p v-if="errorFor('due_date')" class="text-sm text-red-500">
              {{ errorFor("due_date") }}
            </p>
          </div>
        </div>

        <div class="grid gap-2">
          <label class="flex items-center gap-2 text-sm font-medium">
            <input
              v-model="isInstallment"
              type="checkbox"
              :disabled="!installmentsAllowed"
            />
            Parcelado
          </label>
          <div v-if="isInstallment && installmentsAllowed" class="grid gap-2">
            <Label for="installment_count">Número de parcelas</Label>
            <Input
              id="installment_count"
              v-model.number="installmentCount"
              type="number"
              min="2"
              :max="MAX_INSTALLMENTS"
            />
          </div>
          <p v-if="errorFor('installment_count')" class="text-sm text-red-500">
            {{ errorFor("installment_count") }}
          </p>
        </div>

        <div class="grid gap-2">
          <Label for="notes">Observações</Label>
          <Input
            id="notes"
            v-model="notes"
            placeholder="Observações (opcional)"
          />
        </div>

        <DialogFooter>
          <Button type="submit" :disabled="isSaving">
            {{ transaction ? "Salvar" : "Adicionar" }}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
