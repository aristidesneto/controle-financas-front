<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { ChevronLeft, ChevronRight } from "lucide-vue-next";
import type { Category } from "@/types/category";
import type { CreditCard, CreditCardInvoice, CreditCardSummary, InvoiceStatus } from "@/types/creditCard";
import type { DeleteScope, RefundFormData, Transaction, TransactionFormData } from "@/types/transaction";
import TransactionForm from "@/components/transaction/TransactionForm.vue";
import TransactionDetailsDialog from "@/components/transaction/TransactionDetailsDialog.vue";
import TransactionDeleteDialog from "@/components/transaction/TransactionDeleteDialog.vue";
import TransactionRefundDialog from "@/components/transaction/TransactionRefundDialog.vue";
import CardComponent from "@/components/cards/CardComponent.vue";
import CardResume from "@/components/cards/CardResume.vue";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCents, formatDate } from "@/helpers/money";
import { formatYearMonth, shiftYearMonth, toMonthKey, yearMonthOf, type YearMonth } from "@/helpers/month";
import { toIsoDate } from "@/helpers/transactionOccurrences";
import { refundBlockReason } from "@/helpers/transactionRefund";
import { CategoryService } from "@/services/categoryService";
import { CreditCardService } from "@/services/creditCardService";
import { TransactionService, getTransactionFieldErrors, isTransactionInUseError } from "@/services/transactionService";

const route = useRoute();
const cardId = computed(() => String(route.params.id));
const initialMonth = typeof route.query.month === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(route.query.month)
  ? route.query.month : null;
const period = ref<YearMonth>(initialMonth
  ? { year: Number(initialMonth.slice(0, 4)), month: Number(initialMonth.slice(5, 7)) }
  : yearMonthOf(new Date()));
const periodLabel = computed(() => formatYearMonth(period.value));
const month = computed(() => toMonthKey(period.value));
const lockedCard = computed(() => ({ creditCardId: cardId.value, invoiceMonth: month.value }));
const page = ref(1);
const pageSize = 20;
const invoice = ref<CreditCardInvoice | null>(null);
const summary = ref<CreditCardSummary | null>(null);
const categories = ref<Category[] | null>(null);
const creditCards = ref<CreditCard[] | null>(null);
const isLoading = ref(false);
const error = ref<string | null>(null);
const actionError = ref<string | null>(null);
const actionLoading = ref(false);
type TransactionAction = "details" | "edit" | "delete" | "refund";
const lastAction = ref<{ id: string; action: TransactionAction } | null>(null);
const statusLabels: Record<InvoiceStatus, string> = {
  empty: "Vazia", unpaid: "Em aberto", partial: "Parcialmente paga", paid: "Paga",
};
const categoryName = (id: string) => categories.value?.find((c) => c.id === id)?.name ?? "—";

const showForm = ref(false);
const selectedTransaction = ref<Transaction>();
const formErrors = ref<Record<string, string>>({});
const isSaving = ref(false);
const showDelete = ref(false);
const transactionToDelete = ref<Transaction | null>(null);
const isDeleting = ref(false);
const showRefund = ref(false);
const refundTransaction = ref<Transaction | null>(null);
const isRefunding = ref(false);
const refundErrors = ref<Record<string, string>>({});
const refundError = ref<string | null>(null);
const showDetails = ref(false);
const detailsTransaction = ref<Transaction | null>(null);
const isUpdatingPayment = ref(false);
const detailsPaymentError = ref<string | null>(null);
const modalError = ref<string | null>(null);
const paymentDate = ref(toIsoDate(new Date()));
const invoicePaymentError = ref<string | null>(null);
const isPaying = ref(false);
const confirmUndo = ref<"invoice" | "edit" | null>(null);
const pendingSave = ref<{ data: TransactionFormData; paidChange: { paidDate: string | null } } | null>(null);
let request = 0;
let actionRequest = 0;
let context = 0;
let active = true;

async function load() {
  const current = ++request;
  const id = cardId.value;
  const selectedMonth = month.value;
  const selectedPage = page.value;
  isLoading.value = true;
  error.value = null;
  try {
    const [result, summaries, loadedCategories] = await Promise.all([
      CreditCardService.invoice(id, selectedMonth, selectedPage, pageSize),
      CreditCardService.summary(selectedMonth),
      categories.value ? Promise.resolve(categories.value) : CategoryService.getAllWithoutPagination(),
    ]);
    if (current !== request || !active) return;
    if (result.pagination.total_pages > 0 && selectedPage > result.pagination.total_pages) {
      page.value = result.pagination.total_pages;
      return;
    }
    invoice.value = result;
    summary.value = summaries.find((card) => card.credit_card_id === id) ?? null;
    categories.value = loadedCategories;
    if (!summary.value) error.value = "Cartão não encontrado no resumo.";
  } catch (err) {
    if (current !== request || !active) return;
    error.value = "Erro ao carregar a fatura ou as categorias.";
    console.error("Erro ao carregar fatura:", err);
  } finally {
    if (current === request && active) isLoading.value = false;
  }
}

watch([cardId, period], () => {
  page.value = 1;
  context++;
  actionRequest++;
  actionLoading.value = false;
  actionError.value = null;
  showForm.value = false;
  showDelete.value = false;
  showDetails.value = false;
  showRefund.value = false;
  confirmUndo.value = null;
  modalError.value = null;
  invoicePaymentError.value = null;
}, { flush: "sync" });
watch([cardId, month, page], () => {
  request++;
  actionRequest++;
  actionLoading.value = false;
  actionError.value = null;
}, { flush: "sync" });
watch([cardId, month, page], load, { immediate: true, flush: "post" });
onBeforeUnmount(() => { active = false; request++; actionRequest++; context++; });

async function openTransaction(id: string, action: TransactionAction) {
  const current = ++actionRequest;
  lastAction.value = { id, action };
  actionLoading.value = true;
  actionError.value = null;
  try {
    const [transaction, cards] = await Promise.all([
      TransactionService.getById(id),
      action === "edit" && !creditCards.value ? CreditCardService.list() : Promise.resolve(creditCards.value),
    ]);
    if (current !== actionRequest || !active) return;
    if (cards) creditCards.value = cards;
    if (action === "details") {
      detailsTransaction.value = transaction;
      detailsPaymentError.value = null;
      showDetails.value = true;
    } else if (action === "edit") {
      selectedTransaction.value = transaction;
      formErrors.value = {};
      showForm.value = true;
    } else if (action === "refund") {
      const blockReason = refundBlockReason(transaction);
      if (blockReason) {
        actionError.value = blockReason;
        return;
      }
      refundTransaction.value = transaction;
      refundErrors.value = {};
      refundError.value = null;
      showRefund.value = true;
    } else {
      transactionToDelete.value = transaction;
      showDelete.value = true;
    }
  } catch (err) {
    if (current !== actionRequest || !active) return;
    actionError.value = action === "edit" ? "Erro ao carregar lançamento ou cartões." : "Erro ao carregar lançamento.";
    console.error("Erro ao carregar lançamento:", err);
  } finally {
    if (current === actionRequest && active) actionLoading.value = false;
  }
}

async function setInvoicePayment(paidDate: string | null) {
  if (isPaying.value) return;
  const current = context;
  const id = cardId.value;
  const selectedMonth = month.value;
  isPaying.value = true;
  invoicePaymentError.value = null;
  try {
    await CreditCardService.setInvoicePaid(id, selectedMonth, paidDate);
    if (current === context && active) confirmUndo.value = null;
    if (active) await load();
  } catch (err) {
    if (current === context && active) invoicePaymentError.value = "Erro ao atualizar o pagamento da fatura.";
    console.error("Erro ao atualizar pagamento da fatura:", err);
  } finally {
    isPaying.value = false;
  }
}

function saveTransaction(data: TransactionFormData, paidChange: { paidDate: string | null } | null) {
  if (isSaving.value) return;
  if (data.payment_method === "credit_card" && paidChange && paidChange.paidDate === null) {
    pendingSave.value = { data, paidChange };
    confirmUndo.value = "edit";
    return;
  }
  void performSave(data, paidChange);
}

async function openNewTransaction() {
  const current = context;
  actionError.value = null;
  try {
    const cards = creditCards.value ?? (await CreditCardService.list());
    if (current !== context || !active) return;
    creditCards.value = cards;
    selectedTransaction.value = undefined;
    formErrors.value = {};
    modalError.value = null;
    showForm.value = true;
  } catch (err) {
    if (current === context && active) actionError.value = "Erro ao carregar os cartões. Tente novamente.";
    console.error("Erro ao carregar cartões:", err);
  }
}

async function performSave(data: TransactionFormData, paidChange: { paidDate: string | null } | null) {
  if (isSaving.value) return;
  const current = context;
  const id = selectedTransaction.value?.id;
  isSaving.value = true;
  formErrors.value = {};
  modalError.value = null;
  let updateSucceeded = false;
  try {
    const saved = id ? await TransactionService.update(id, data) : await TransactionService.create(data);
    updateSucceeded = true;
    if (paidChange) {
      if (saved.payment_method === "credit_card" && saved.credit_card_id && saved.invoice_month) {
        await CreditCardService.setInvoicePaid(saved.credit_card_id, saved.invoice_month, paidChange.paidDate);
      } else {
        await TransactionService.setInstallmentPaid(saved.id, 1, paidChange.paidDate);
      }
    }
    if (current === context && active) {
      showForm.value = false;
      confirmUndo.value = null;
      pendingSave.value = null;
    }
    if (active) await load();
  } catch (err) {
    if (current === context && active) {
      const fields = getTransactionFieldErrors(err);
      if (!updateSucceeded && fields) formErrors.value = fields;
      modalError.value = updateSucceeded
        ? "O lançamento foi salvo, mas o pagamento não foi atualizado. Confira os dados e tente novamente."
        : "Erro ao salvar o lançamento. Confira os dados e tente novamente.";
    }
    console.error("Erro ao salvar lançamento:", err);
    if (active) await load();
  } finally {
    isSaving.value = false;
  }
}

async function confirmDelete(scope: DeleteScope) {
  if (!transactionToDelete.value || isDeleting.value) return;
  const current = context;
  isDeleting.value = true;
  modalError.value = null;
  try {
    await TransactionService.delete(transactionToDelete.value.id, scope);
    if (current === context && active) showDelete.value = false;
    if (active) await load();
  } catch (err) {
    if (current === context && active) {
      modalError.value = isTransactionInUseError(err)
        ? "Este lançamento possui estornos e não pode ser excluído."
        : "Erro ao excluir lançamento. Tente novamente.";
    }
    console.error("Erro ao excluir lançamento:", err);
  } finally {
    isDeleting.value = false;
  }
}

function refundFromDetails() {
  if (!detailsTransaction.value) return;
  showDetails.value = false;
  void openTransaction(detailsTransaction.value.id, "refund");
}

async function saveRefund(data: RefundFormData) {
  if (!refundTransaction.value || isRefunding.value) return;
  const current = context;
  const id = refundTransaction.value.id;
  isRefunding.value = true;
  refundErrors.value = {};
  refundError.value = null;
  try {
    await TransactionService.refund(id, data);
    if (current === context && active) showRefund.value = false;
    if (active) await load();
  } catch (err) {
    if (current === context && active) {
      const fields = getTransactionFieldErrors(err);
      if (fields) refundErrors.value = fields;
      else refundError.value = "Erro ao registrar estorno. Tente novamente.";
    }
    console.error("Erro ao registrar estorno:", err);
  } finally {
    isRefunding.value = false;
  }
}

async function setInstallmentPaid(number: number, paidDate: string | null) {
  if (!detailsTransaction.value || isUpdatingPayment.value) return;
  const current = context;
  isUpdatingPayment.value = true;
  detailsPaymentError.value = null;
  try {
    const result = await TransactionService.setInstallmentPaid(detailsTransaction.value.id, number, paidDate);
    if (current === context && active && showDetails.value) detailsTransaction.value = result;
    if (active) await load();
  } catch (err) {
    if (current === context && active) detailsPaymentError.value = "Erro ao atualizar pagamento da parcela.";
    console.error("Erro ao atualizar parcela:", err);
  } finally {
    isUpdatingPayment.value = false;
  }
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-start justify-between gap-2">
      <div class="space-y-1">
        <RouterLink :to="{ name: 'credit-cards', query: { month } }" class="text-sm text-muted-foreground hover:underline">← Cartões</RouterLink>
        <h2 class="text-3xl font-bold tracking-tight">{{ invoice?.credit_card_id === cardId ? invoice.name : "Cartão" }}</h2>
      </div>
      <Button size="sm" @click="openNewTransaction">Novo lançamento</Button>
    </div>

    <div class="flex items-center justify-between gap-2">
      <Button variant="outline" size="sm" class="h-8 w-8 p-0" @click="period = shiftYearMonth(period, -1)">
        <span class="sr-only">Mês anterior</span><ChevronLeft class="h-4 w-4" />
      </Button>
      <h3 class="text-lg font-medium">Fatura de {{ periodLabel }}</h3>
      <Button variant="outline" size="sm" class="h-8 w-8 p-0" @click="period = shiftYearMonth(period, 1)">
        <span class="sr-only">Próximo mês</span><ChevronRight class="h-4 w-4" />
      </Button>
    </div>

    <div v-if="isLoading" class="p-4 text-center" role="status">Carregando fatura...</div>
    <div v-else-if="error" class="p-4 text-center text-red-500" role="alert">
      {{ error }} <Button variant="link" @click="load">Tentar novamente</Button>
    </div>
    <template v-else-if="invoice && summary">
      <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <CardResume title="Fatura do mês" :content="formatCents(invoice.total_cents)" />
        <CardResume title="Total pago" :content="formatCents(invoice.paid_cents)" />
        <CardResume title="Limite usado" :content="formatCents(summary.used_limit_cents)" />
        <CardResume title="Limite disponível" :content="summary.available_limit_cents === null ? 'Sem limite informado' : formatCents(summary.available_limit_cents)" />
      </div>
      <p class="text-sm text-muted-foreground">
        Fechamento: {{ formatDate(invoice.closing_date) }} · Vencimento: {{ formatDate(invoice.due_date) }} · Melhor dia de compra: dia {{ summary.best_purchase_day }}
        · Limite: {{ summary.limit_cents === null ? "Não informado" : formatCents(summary.limit_cents) }}
      </p>
      <div class="space-y-3 rounded-lg border p-4">
        <p><strong>Status:</strong> {{ statusLabels[invoice.status] }} · {{ invoice.installments_count }} parcela(s)<span v-if="invoice.paid_date"> · Paga em {{ formatDate(invoice.paid_date) }}</span></p>
        <p v-if="invoice.status === 'empty'" class="text-sm text-muted-foreground">Esta fatura não possui parcelas para pagar.</p>
        <template v-else>
          <p v-if="invoice.status === 'partial'" class="text-sm text-muted-foreground">Pagar a fatura substituirá a data de pagamento de todas as parcelas, inclusive as já pagas.</p>
          <form v-if="invoice.status !== 'paid'" class="flex flex-wrap items-end gap-3" @submit.prevent="setInvoicePayment(paymentDate)">
            <div class="grid gap-2">
              <Label for="invoice-payment-date">Data do pagamento</Label>
              <Input id="invoice-payment-date" v-model="paymentDate" type="date" required :disabled="isPaying" />
            </div>
            <Button type="submit" :disabled="isPaying">{{ isPaying ? "Salvando..." : "Pagar fatura" }}</Button>
          </form>
          <Button v-if="invoice.status === 'paid' || invoice.status === 'partial'" type="button" variant="outline" :disabled="isPaying" @click="invoicePaymentError = null; confirmUndo = 'invoice'">Desfazer pagamento</Button>
          <p v-if="invoicePaymentError && !confirmUndo" class="text-sm text-red-500" role="alert">{{ invoicePaymentError }}</p>
        </template>
      </div>
      <div v-if="actionLoading" role="status" class="text-sm">Carregando lançamento...</div>
      <div v-if="actionError" class="text-sm text-red-500" role="alert">
        {{ actionError }} <Button variant="link" @click="lastAction && openTransaction(lastAction.id, lastAction.action)">Tentar novamente</Button>
      </div>
      <CardComponent>
        <template #content>
          <div class="overflow-x-auto text-sm">
            <Table>
              <TableHeader><TableRow><TableHead>Compra</TableHead><TableHead>Descrição</TableHead><TableHead>Categoria</TableHead><TableHead>Parcela</TableHead><TableHead>Valor</TableHead><TableHead>Status</TableHead><TableHead>Ações</TableHead></TableRow></TableHeader>
              <TableBody>
                <TableRow v-for="item in invoice.items" :key="`${item.transaction_id}-${item.number}`">
                  <TableCell>{{ formatDate(item.purchase_date) }}</TableCell>
                  <TableCell>{{ item.description }}<span v-if="item.type === 'refund'" class="ml-2 inline-flex items-center rounded-full border border-green-600/30 bg-green-600/10 px-2 py-0.5 text-xs font-medium text-green-600">Estorno</span></TableCell>
                  <TableCell>{{ categoryName(item.category_id) }}</TableCell>
                  <TableCell>{{ item.number }}/{{ item.installment_count }}</TableCell>
                  <TableCell :class="item.type === 'refund' ? 'text-green-600' : undefined">{{ item.type === 'refund' ? '−' : '' }}{{ formatCents(item.amount_cents) }}</TableCell>
                  <TableCell>{{ item.paid_date ? `Paga em ${formatDate(item.paid_date)}` : "Em aberto" }}</TableCell>
                  <TableCell><div class="flex gap-1">
                    <Button variant="ghost" size="sm" :disabled="actionLoading" @click="openTransaction(item.transaction_id, 'details')">Detalhes</Button>
                    <Button v-if="item.type === 'expense'" variant="ghost" size="sm" :disabled="actionLoading" @click="openTransaction(item.transaction_id, 'refund')">Estornar</Button>
                    <Button v-if="item.type !== 'refund'" variant="ghost" size="sm" :disabled="actionLoading" @click="openTransaction(item.transaction_id, 'edit')">Editar</Button>
                    <Button variant="ghost" size="sm" :disabled="actionLoading" @click="openTransaction(item.transaction_id, 'delete')">Excluir</Button>
                  </div></TableCell>
                </TableRow>
                <TableRow v-if="!invoice.items.length"><TableCell colspan="7" class="text-center text-muted-foreground">Nenhuma parcela nesta fatura.</TableCell></TableRow>
              </TableBody>
            </Table>
          </div>
          <div class="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>{{ invoice.pagination.total_items }} parcela(s) · Página {{ invoice.pagination.page }} de {{ Math.max(1, invoice.pagination.total_pages) }}</span>
            <div class="flex gap-2">
              <Button variant="outline" size="sm" :disabled="page <= 1" @click="page--">Anterior</Button>
              <Button variant="outline" size="sm" :disabled="page >= invoice.pagination.total_pages" @click="page++">Próxima</Button>
            </div>
          </div>
        </template>
      </CardComponent>
    </template>

    <TransactionForm :is-open="showForm" :transaction="selectedTransaction" :categories="categories ?? []" :credit-cards="creditCards ?? []" :locked-credit-card="lockedCard" :server-errors="formErrors" :is-saving="isSaving" @close="!isSaving && (showForm = false)" @save="saveTransaction" />
    <TransactionDetailsDialog :is-open="showDetails" :transaction="detailsTransaction" :categories="categories ?? []" :is-updating-payment="isUpdatingPayment" :payment-error="detailsPaymentError" @close="!isUpdatingPayment && (showDetails = false)" @set-installment-paid="setInstallmentPaid" @refund="refundFromDetails" />
    <TransactionDeleteDialog :is-open="showDelete" :name="transactionToDelete?.description ?? ''" :is-recurring="transactionToDelete?.is_recurring ?? false" :is-loading="isDeleting" @close="!isDeleting && (showDelete = false)" @confirm="confirmDelete" />
    <TransactionRefundDialog :is-open="showRefund" :transaction="refundTransaction" :is-saving="isRefunding" :server-errors="refundErrors" :error="refundError" @close="!isRefunding && (showRefund = false)" @save="saveRefund" />

    <Dialog :open="!!confirmUndo" @update:open="!isPaying && !isSaving && (confirmUndo = null)">
      <DialogContent>
        <DialogHeader><DialogTitle>Desfazer pagamento da fatura?</DialogTitle><DialogDescription>O pagamento de todas as parcelas desta fatura será desfeito.</DialogDescription></DialogHeader>
        <p v-if="confirmUndo === 'invoice' && invoicePaymentError" class="text-sm text-red-500" role="alert">{{ invoicePaymentError }}</p>
        <DialogFooter>
          <Button variant="outline" :disabled="isPaying || isSaving" @click="confirmUndo = null">Cancelar</Button>
          <Button variant="destructive" :disabled="isPaying || isSaving" @click="confirmUndo === 'invoice' ? setInvoicePayment(null) : pendingSave && performSave(pendingSave.data, pendingSave.paidChange)">Desfazer pagamento</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    <Dialog :open="!!modalError" @update:open="modalError = null">
      <DialogContent>
        <DialogHeader><DialogTitle>Não foi possível concluir a operação</DialogTitle><DialogDescription>{{ modalError }}</DialogDescription></DialogHeader>
        <DialogFooter><Button @click="modalError = null">Voltar</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
