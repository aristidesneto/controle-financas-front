<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { ChevronLeft, ChevronRight } from "lucide-vue-next";
import { isAxiosError } from "axios";
import type { CreditCardFormData, CreditCardSummary, InvoiceStatus } from "@/types/creditCard";
import CreditCardForm from "@/components/creditCard/CreditCardForm.vue";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatCents, formatDate } from "@/helpers/money";
import {
  formatYearMonth,
  shiftYearMonth,
  toMonthKey,
  yearMonthOf,
  type YearMonth,
} from "@/helpers/month";
import { CreditCardService } from "@/services/creditCardService";

const summaries = ref<CreditCardSummary[]>([]);
const isLoading = ref(false);
const error = ref<string | null>(null);
const showForm = ref(false);
const selectedCard = ref<CreditCardSummary>();
const formError = ref<string | null>(null);
const isSaving = ref(false);
const cardToDelete = ref<CreditCardSummary | null>(null);
const deleteError = ref<string | null>(null);
const isDeleting = ref(false);

const route = useRoute();
const initialMonth = typeof route.query.month === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(route.query.month)
  ? route.query.month : null;
const period = ref<YearMonth>(initialMonth
  ? { year: Number(initialMonth.slice(0, 4)), month: Number(initialMonth.slice(5, 7)) }
  : yearMonthOf(new Date()));
const periodLabel = computed(() => formatYearMonth(period.value));
const month = computed(() => toMonthKey(period.value));
const statusLabels: Record<InvoiceStatus, string> = {
  empty: "Vazia",
  unpaid: "Em aberto",
  partial: "Parcialmente paga",
  paid: "Paga",
};
const usedPercent = (summary: CreditCardSummary) =>
  summary.limit_cents ? Math.round((summary.used_limit_cents / summary.limit_cents) * 10000) / 100 : 0;
const barPercent = (summary: CreditCardSummary) =>
  Math.max(0, Math.min(100, usedPercent(summary)));

// Requisições antigas (navegação rápida entre meses) não sobrescrevem a resposta atual.
let request = 0;

async function load() {
  const id = ++request;
  isLoading.value = true;
  try {
    const result = await CreditCardService.summary(month.value);
    if (id !== request) return;
    summaries.value = result;
    error.value = null;
  } catch (err) {
    if (id !== request) return;
    error.value = "Erro ao carregar cartões";
    console.error("Erro ao carregar cartões:", err);
  } finally {
    if (id === request) isLoading.value = false;
  }
}

onMounted(load);
watch(period, load, { flush: "sync" });
onBeforeUnmount(() => { request++; });

const goToPreviousMonth = () => {
  period.value = shiftYearMonth(period.value, -1);
};

const goToNextMonth = () => {
  period.value = shiftYearMonth(period.value, 1);
};

function openForm(card?: CreditCardSummary) {
  selectedCard.value = card;
  formError.value = null;
  showForm.value = true;
}

async function saveCard(data: CreditCardFormData) {
  if (isSaving.value) return;
  isSaving.value = true;
  formError.value = null;
  try {
    if (selectedCard.value) {
      await CreditCardService.update(selectedCard.value.credit_card_id, data);
    } else {
      await CreditCardService.create(data);
    }
    showForm.value = false;
    await load();
  } catch (err) {
    formError.value = "Não foi possível salvar o cartão. Tente novamente.";
    console.error("Erro ao salvar cartão:", err);
  } finally {
    isSaving.value = false;
  }
}

function openDelete(card: CreditCardSummary) {
  cardToDelete.value = card;
  deleteError.value = null;
}

function closeDelete() {
  if (!isDeleting.value) cardToDelete.value = null;
}

async function deleteCard() {
  if (!cardToDelete.value || isDeleting.value) return;
  isDeleting.value = true;
  deleteError.value = null;
  try {
    await CreditCardService.delete(cardToDelete.value.credit_card_id);
    cardToDelete.value = null;
    await load();
  } catch (err) {
    deleteError.value = isAxiosError(err) && err.response?.status === 409
      ? "Este cartão possui lançamentos vinculados e não pode ser removido."
      : "Não foi possível remover o cartão. Tente novamente.";
    console.error("Erro ao remover cartão:", err);
  } finally {
    isDeleting.value = false;
  }
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="text-3xl font-bold tracking-tight">Cartões</h2>
      <Button @click="openForm()">Novo cartão</Button>
    </div>

    <div class="flex items-center justify-between gap-2">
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
      <Button variant="link" class="ml-2" @click="load">
        Tentar novamente
      </Button>
    </div>

    <p v-else-if="summaries.length === 0" class="p-4 text-center text-muted-foreground">
      Nenhum cartão cadastrado.
    </p>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      <article
        v-for="summary in summaries"
        :key="summary.credit_card_id"
        class="rounded-lg border"
      >
        <RouterLink
          :to="{ name: 'credit-card-detail', params: { id: summary.credit_card_id }, query: { month } }"
          class="block rounded-t-lg p-4 hover:bg-muted/50"
        >
        <div class="flex items-center justify-between gap-2">
          <h4 class="font-semibold">{{ summary.name }}</h4>
          <span class="text-xs text-muted-foreground">
            Fecha {{ formatDate(summary.closing_date) }} · vence {{ formatDate(summary.due_date) }}
          </span>
        </div>

        <dl class="mt-3 grid grid-cols-2 gap-2 text-sm">
          <div>
            <dt class="text-muted-foreground">Fatura do mês</dt>
            <dd class="font-medium">{{ formatCents(summary.invoice_total_cents) }}</dd>
          </div>
          <div>
            <dt class="text-muted-foreground">Valor pago</dt>
            <dd class="font-medium">{{ formatCents(summary.invoice_paid_cents) }}</dd>
          </div>
          <div>
            <dt class="text-muted-foreground">Status</dt>
            <dd class="font-medium">{{ statusLabels[summary.invoice_status] }}</dd>
          </div>
          <div>
            <dt class="text-muted-foreground">Melhor dia de compra</dt>
            <dd class="font-medium">dia {{ summary.best_purchase_day }}</dd>
          </div>
        </dl>

        <div class="mt-3 space-y-1 text-xs text-muted-foreground">
          <p>Limite usado: {{ formatCents(summary.used_limit_cents) }}</p>
          <template v-if="summary.limit_cents !== null">
            <p>Limite total: {{ formatCents(summary.limit_cents) }} · Disponível: {{ summary.available_limit_cents === null ? '—' : formatCents(summary.available_limit_cents) }}</p>
            <template v-if="summary.limit_cents > 0">
              <p>{{ usedPercent(summary) }}% do limite usado<span v-if="summary.used_limit_cents > summary.limit_cents"> · Limite excedido</span></p>
              <div
                class="h-2 w-full rounded-full bg-muted"
                role="progressbar"
                :aria-label="`Limite usado de ${summary.name}`"
                aria-valuemin="0"
                aria-valuemax="100"
                :aria-valuenow="barPercent(summary)"
                :aria-valuetext="`${usedPercent(summary)}% do limite usado${summary.used_limit_cents > summary.limit_cents ? ', limite excedido' : ''}`"
              >
                <div
                  class="h-2 rounded-full"
                  :class="usedPercent(summary) >= 100 ? 'bg-red-600' : 'bg-blue-600'"
                  :style="{ width: `${barPercent(summary)}%` }"
                ></div>
              </div>
            </template>
          </template>
          <p v-else>Sem limite informado.</p>
        </div>
        </RouterLink>
        <div class="flex justify-end gap-2 border-t p-3">
          <Button variant="outline" size="sm" :aria-label="`Editar cartão ${summary.name}`" @click="openForm(summary)">
            Editar
          </Button>
          <Button variant="destructive" size="sm" :aria-label="`Remover cartão ${summary.name}`" @click="openDelete(summary)">
            Remover
          </Button>
        </div>
      </article>
    </div>

    <p class="text-xs text-muted-foreground">
      O limite usado soma parcelas não pagas a partir do mês atual, sem limite de meses futuros; parcelas de meses anteriores são excluídas.
    </p>

    <CreditCardForm
      :is-open="showForm"
      :card="selectedCard"
      :is-saving="isSaving"
      :error="formError"
      @close="showForm = false"
      @save="saveCard"
    />

    <Dialog :open="!!cardToDelete" @update:open="(open) => { if (!open) closeDelete(); }">
      <DialogContent class="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Remover cartão?</DialogTitle>
          <DialogDescription>
            Deseja remover o cartão {{ cardToDelete?.name }}? Cartões com lançamentos vinculados não podem ser removidos.
          </DialogDescription>
        </DialogHeader>
        <p v-if="deleteError" role="alert" class="text-sm text-destructive">{{ deleteError }}</p>
        <DialogFooter>
          <Button type="button" variant="secondary" :disabled="isDeleting" @click="closeDelete">Cancelar</Button>
          <Button type="button" variant="destructive" :disabled="isDeleting" @click="deleteCard">
            {{ isDeleting ? "Removendo..." : "Remover" }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
