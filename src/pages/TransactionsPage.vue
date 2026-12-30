<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import type { Category } from "@/types/category";
import type {
  DeleteScope,
  RefundFormData,
  Transaction,
  TransactionFormData,
} from "@/types/transaction";
import type { CreditCard } from "@/types/creditCard";
import TransactionForm from "@/components/transaction/TransactionForm.vue";
import TransactionTable from "@/components/transaction/TransactionTable.vue";
import TransactionDetailsDialog from "@/components/transaction/TransactionDetailsDialog.vue";
import TransactionDeleteDialog from "@/components/transaction/TransactionDeleteDialog.vue";
import TransactionRefundDialog from "@/components/transaction/TransactionRefundDialog.vue";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  formatYearMonth,
  shiftYearMonth,
  toMonthKey,
  yearMonthOf,
  type YearMonth,
} from "@/helpers/month";
import {
  expandOccurrences,
  occurrenceStatus,
  occurrencesInMonth,
  toIsoDate,
  type TransactionOccurrence,
} from "@/helpers/transactionOccurrences";
import { ChevronLeft, ChevronRight } from "lucide-vue-next";
import CardComponent from "@/components/cards/CardComponent.vue";
import TransactionSummary from "@/components/transaction/TransactionSummary.vue";
import { CategoryService } from "@/services/categoryService";
import { CreditCardService } from "@/services/creditCardService";
import {
  TransactionService,
  getTransactionFieldErrors,
  isTransactionInUseError,
} from "@/services/transactionService";

const transactions = ref<Transaction[]>([]);
const categories = ref<Category[]>([]);
const creditCards = ref<CreditCard[]>([]);
// Começa carregando: evita renderizar totais zerados antes da primeira resposta.
const isLoading = ref(true);
const transactionsError = ref<string | null>(null);
const categoriesError = ref<string | null>(null);
const creditCardsError = ref<string | null>(null);
const error = computed(
  () =>
    transactionsError.value ??
    categoriesError.value ??
    creditCardsError.value
);

const showForm = ref(false);
const selectedTransaction = ref<Transaction | undefined>();
const formErrors = ref<Record<string, string>>({});
const isSaving = ref(false);

const showConfirmDelete = ref(false);
const transactionToDelete = ref<Transaction | null>(null);
const isDeleting = ref(false);

const showRefund = ref(false);
const refundTransaction = ref<Transaction | null>(null);
const isRefunding = ref(false);
const refundErrors = ref<Record<string, string>>({});
const refundError = ref<string | null>(null);

const currentFilter = ref<"all" | "income" | "expense">("all");
// "all": sem filtro; "none": sem cartão; senão, id do cartão.
const cardFilter = ref<string>("all");
const searchName = ref("");
// "all": sem filtro; senão, id da categoria.
const categoryFilter = ref<string>("all");
// "all": sem filtro; senão, "pago", "vencido" ou "aberto".
const statusFilter = ref<string>("all");

const PAGE_SIZE = 10;
const page = ref(1);

const period = ref<YearMonth>(yearMonthOf(new Date()));
const periodLabel = computed(() => formatYearMonth(period.value));

const occurrences = computed(() => expandOccurrences(transactions.value));

const monthOccurrences = computed(() =>
  occurrencesInMonth(occurrences.value, period.value)
);

const today = toIsoDate(new Date());

// Estorno é crédito: entra nas despesas do mês com sinal negativo.
const isExpenseOrRefund = (o: TransactionOccurrence) =>
  o.transaction.type === "expense" || o.transaction.type === "refund";
const signedExpenseCents = (o: TransactionOccurrence) =>
  o.transaction.type === "refund" ? -o.amountCents : o.amountCents;

const normalizeText = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

const filteredOccurrences = computed(() => {
  const term = normalizeText(searchName.value.trim());
  return monthOccurrences.value
    .filter(
      (o) =>
        (currentFilter.value === "all" ||
          (currentFilter.value === "expense"
            ? isExpenseOrRefund(o)
            : o.transaction.type === currentFilter.value)) &&
        (cardFilter.value === "all" ||
          (cardFilter.value === "none"
            ? o.transaction.payment_method !== "credit_card"
            : o.transaction.credit_card_id === cardFilter.value)) &&
        (categoryFilter.value === "all" ||
          o.transaction.category_id === categoryFilter.value) &&
        (statusFilter.value === "all" ||
          occurrenceStatus(o, today) === statusFilter.value) &&
        (term === "" ||
          normalizeText(o.transaction.description).includes(term))
    )
    .sort((a, b) => b.dueDate.localeCompare(a.dueDate));
});

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredOccurrences.value.length / PAGE_SIZE))
);
// Página atual limitada ao total: some a última página ao excluir o único item dela.
const currentPage = computed(() => Math.min(page.value, totalPages.value));

const pagedOccurrences = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE;
  return filteredOccurrences.value.slice(start, start + PAGE_SIZE);
});

const goToPreviousPage = () => {
  page.value = currentPage.value - 1;
};

const goToNextPage = () => {
  page.value = currentPage.value + 1;
};

const totalIncome = computed(() =>
  monthOccurrences.value
    .filter((o) => o.transaction.type === "income")
    .reduce((sum, o) => sum + o.amountCents, 0)
);

const totalExpense = computed(() =>
  monthOccurrences.value
    .filter(isExpenseOrRefund)
    .reduce((sum, o) => sum + signedExpenseCents(o), 0)
);

const pendingExpense = computed(() =>
  monthOccurrences.value
    .filter(
      (o) => isExpenseOrRefund(o) && occurrenceStatus(o, today) !== "pago"
    )
    .reduce((sum, o) => sum + signedExpenseCents(o), 0)
);

const overdueExpenseCount = computed(
  () =>
    monthOccurrences.value.filter(
      (o) =>
        o.transaction.type === "expense" &&
        occurrenceStatus(o, today) === "vencido"
    ).length
);

const showDetails = ref(false);
const detailsTransaction = ref<Transaction | null>(null);
const isUpdatingPayment = ref(false);
const paymentError = ref<string | null>(null);

const handleSetInstallmentPaid = async (number: number, paidDate: string | null) => {
  if (!detailsTransaction.value) return;

  try {
    isUpdatingPayment.value = true;
    paymentError.value = null;
    detailsTransaction.value = await TransactionService.setInstallmentPaid(
      detailsTransaction.value.id,
      number,
      paidDate
    );
    await loadTransactions();
  } catch (err) {
    paymentError.value = "Erro ao atualizar pagamento da parcela";
    console.error("Erro ao atualizar pagamento da parcela:", err);
  } finally {
    isUpdatingPayment.value = false;
  }
};

const goToPreviousMonth = () => {
  period.value = shiftYearMonth(period.value, -1);
};

const goToNextMonth = () => {
  period.value = shiftYearMonth(period.value, 1);
};

const handleViewDetails = (transaction: Transaction) => {
  detailsTransaction.value = transaction;
  paymentError.value = null;
  showDetails.value = true;
};

const handleRefund = (transaction: Transaction) => {
  refundTransaction.value = transaction;
  refundErrors.value = {};
  refundError.value = null;
  showRefund.value = true;
};

const handleRefundFromDetails = () => {
  if (!detailsTransaction.value) return;
  showDetails.value = false;
  handleRefund(detailsTransaction.value);
};

const saveRefund = async (data: RefundFormData) => {
  if (!refundTransaction.value || isRefunding.value) return;

  try {
    isRefunding.value = true;
    refundErrors.value = {};
    refundError.value = null;
    await TransactionService.refund(refundTransaction.value.id, data);
    showRefund.value = false;
    await loadTransactions();
  } catch (err) {
    const fieldErrors = getTransactionFieldErrors(err);
    if (fieldErrors) {
      refundErrors.value = fieldErrors;
    } else {
      refundError.value = "Erro ao registrar estorno. Tente novamente.";
      console.error("Erro ao registrar estorno:", err);
    }
  } finally {
    isRefunding.value = false;
  }
};

async function loadCategories() {
  try {
    categoriesError.value = null;
    categories.value = await CategoryService.getAllWithoutPagination();
  } catch (err) {
    categoriesError.value = "Erro ao carregar categorias";
    console.error("Erro ao buscar categorias:", err);
  }
}

async function loadCreditCards() {
  try {
    creditCardsError.value = null;
    creditCards.value = await CreditCardService.list();
  } catch (err) {
    creditCardsError.value = "Erro ao carregar cartões";
    console.error("Erro ao buscar cartões:", err);
  }
}

// Requisições antigas (navegação rápida entre meses) não sobrescrevem a resposta atual.
let transactionsRequest = 0;

async function loadTransactions() {
  const request = ++transactionsRequest;
  isLoading.value = true;
  try {
    const data = await TransactionService.list({
      month: toMonthKey(period.value),
      type: "all",
    });
    if (request !== transactionsRequest) return;
    transactions.value = data;
    transactionsError.value = null;
  } catch (err) {
    if (request !== transactionsRequest) return;
    transactionsError.value = "Erro ao carregar lançamentos";
    console.error("Erro ao buscar lançamentos:", err);
  } finally {
    if (request === transactionsRequest) isLoading.value = false;
  }
}

const loadData = () =>
  Promise.all([loadCategories(), loadCreditCards(), loadTransactions()]);

onMounted(loadData);
watch(period, () => loadTransactions());
watch(
  [period, currentFilter, cardFilter, categoryFilter, statusFilter, searchName],
  () => {
    page.value = 1;
  }
);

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

const handleSaveTransaction = async (
  data: TransactionFormData,
  paidChange: { paidDate: string | null } | null
) => {
  try {
    isSaving.value = true;
    formErrors.value = {};
    if (selectedTransaction.value) {
      const id = selectedTransaction.value.id;
      await TransactionService.update(id, data);
      if (paidChange) {
        await TransactionService.setInstallmentPaid(id, 1, paidChange.paidDate);
      }
    } else {
      const created = await TransactionService.create(data);
      if (paidChange) {
        await TransactionService.setInstallmentPaid(created.id, 1, paidChange.paidDate);
      }
    }
    showForm.value = false;
    await loadTransactions();
  } catch (err) {
    const fieldErrors = getTransactionFieldErrors(err);
    if (fieldErrors) {
      formErrors.value = fieldErrors;
    } else {
      transactionsError.value = "Erro ao salvar lançamento";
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

const confirmDelete = async (scope: DeleteScope) => {
  if (!transactionToDelete.value) return;

  try {
    isDeleting.value = true;
    transactionsError.value = null;
    await TransactionService.delete(transactionToDelete.value.id, scope);
    showConfirmDelete.value = false;
    await loadTransactions();
  } catch (err) {
    transactionsError.value = isTransactionInUseError(err)
      ? "Este lançamento possui estornos e não pode ser excluído."
      : "Erro ao excluir lançamento";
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
          <div class="mb-4 flex items-center justify-between gap-2">
            <Button
              variant="outline"
              size="sm"
              class="h-8 w-8 p-0"
              @click="goToPreviousMonth"
            >
              <span class="sr-only">Mês anterior</span>
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <h3 class="text-lg font-medium">{{ periodLabel }}</h3>
            <Button
              variant="outline"
              size="sm"
              class="h-8 w-8 p-0"
              @click="goToNextMonth"
            >
              <span class="sr-only">Próximo mês</span>
              <ChevronRight class="h-4 w-4" />
            </Button>
          </div>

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
            <div class="flex flex-wrap items-center justify-between gap-2">
              <TabsList>
                <TabsTrigger value="all">Todos</TabsTrigger>
                <TabsTrigger value="income">Receitas</TabsTrigger>
                <TabsTrigger value="expense">Despesas</TabsTrigger>
              </TabsList>
              <Select v-model="cardFilter">
                <SelectTrigger class="w-56">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os pagamentos</SelectItem>
                  <SelectItem value="none">Sem cartão</SelectItem>
                  <SelectItem
                    v-for="card in creditCards"
                    :key="card.id"
                    :value="card.id"
                  >
                    {{ card.name }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="grid grid-cols-1 gap-2 md:grid-cols-3">
              <div class="space-y-1">
                <Label for="transaction-search">Nome</Label>
                <Input
                  id="transaction-search"
                  v-model="searchName"
                  placeholder="Buscar lançamento"
                />
              </div>
              <div class="space-y-1">
                <Label for="transaction-category">Categoria</Label>
                <Select v-model="categoryFilter">
                  <SelectTrigger id="transaction-category" class="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas as categorias</SelectItem>
                    <SelectItem
                      v-for="category in categories"
                      :key="category.id"
                      :value="category.id"
                    >
                      {{ category.name }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="space-y-1">
                <Label for="transaction-status">Status</Label>
                <Select v-model="statusFilter">
                  <SelectTrigger id="transaction-status" class="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os status</SelectItem>
                    <SelectItem value="pago">Pago</SelectItem>
                    <SelectItem value="vencido">Vencido</SelectItem>
                    <SelectItem value="aberto">Aberto</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <TransactionTable
              :occurrences="pagedOccurrences"
              :categories="categories"
              @details="handleViewDetails"
              @edit="handleEditTransaction"
              @delete="handleDeleteTransaction"
              @refund="handleRefund"
            />
            <div class="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span class="text-muted-foreground">
                {{ filteredOccurrences.length }} lançamento(s) · Página
                {{ currentPage }} de {{ totalPages }}
              </span>
              <div class="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  :disabled="currentPage <= 1"
                  @click="goToPreviousPage"
                >
                  Anterior
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  :disabled="currentPage >= totalPages"
                  @click="goToNextPage"
                >
                  Próxima
                </Button>
              </div>
            </div>
          </Tabs>
        </template>
      </CardComponent>

      <div class="col-span-1">
        <TransactionSummary
          v-if="!transactionsError"
          :loading="isLoading"
          :income-cents="totalIncome"
          :expense-cents="totalExpense"
          :pending-expense-cents="pendingExpense"
          :overdue-expense-count="overdueExpenseCount"
        />
      </div>
    </div>

    <TransactionForm
      :is-open="showForm"
      :transaction="selectedTransaction"
      :categories="categories"
      :credit-cards="creditCards"
      :server-errors="formErrors"
      :is-saving="isSaving"
      @close="showForm = false"
      @save="handleSaveTransaction"
    />

    <TransactionDetailsDialog
      :is-open="showDetails"
      :transaction="detailsTransaction"
      :categories="categories"
      :is-updating-payment="isUpdatingPayment"
      :payment-error="paymentError"
      @close="showDetails = false"
      @set-installment-paid="handleSetInstallmentPaid"
      @refund="handleRefundFromDetails"
    />

    <TransactionDeleteDialog
      :is-open="showConfirmDelete"
      :name="transactionToDelete?.description ?? ''"
      :is-recurring="transactionToDelete?.is_recurring ?? false"
      :is-loading="isDeleting"
      @close="showConfirmDelete = false"
      @confirm="confirmDelete"
    />

    <TransactionRefundDialog
      :is-open="showRefund"
      :transaction="refundTransaction"
      :is-saving="isRefunding"
      :server-errors="refundErrors"
      :error="refundError"
      @close="!isRefunding && (showRefund = false)"
      @save="saveRefund"
    />
  </div>
</template>
