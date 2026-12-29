<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarClock,
  Wallet,
} from "lucide-vue-next";
import DashboardKpiCard from "@/components/dashboard/DashboardKpiCard.vue";
import DashboardChartCategory from "@/components/dashboard/DashboardChartCategory.vue";
import DashboardBarChart from "@/components/dashboard/DashboardBarChart.vue";
import DashboardCreditCards from "@/components/dashboard/DashboardCreditCards.vue";
import DashboardTransactions from "@/components/dashboard/DashboardTransactions.vue";
import DashboardUpcomingBills from "@/components/dashboard/DashboardUpcomingBills.vue";
import { Button } from "@/components/ui/button";
import { CreditCardService, DashboardService } from "@/services";
import type { DashboardSummary } from "@/types/dashboard";
import type { CreditCardSummary } from "@/types/creditCard";
import {
  formatCents,
  formatSignedPercent,
  percentChange,
} from "@/helpers/money";
import { formatMonthKey } from "@/helpers/month";

type Tone = "positive" | "negative" | "neutral";

interface Change {
  text: string;
  tone: Tone;
}

const summary = ref<DashboardSummary | null>(null);
const loading = ref(true);
const error = ref("");

const cards = ref<CreditCardSummary[]>([]);
const cardsLoading = ref(true);
const cardsError = ref(false);

const loadSummary = async () => {
  loading.value = true;
  error.value = "";
  try {
    summary.value = await DashboardService.getSummary();
  } catch (err) {
    error.value = "Erro ao carregar o dashboard";
    console.error("Erro ao carregar o dashboard:", err);
  } finally {
    loading.value = false;
  }
};

const loadCards = async (month: string) => {
  cardsLoading.value = true;
  cardsError.value = false;
  try {
    cards.value = await CreditCardService.summary(month);
  } catch (err) {
    cardsError.value = true;
    console.error("Erro ao carregar os cartões:", err);
  } finally {
    cardsLoading.value = false;
  }
};

const money = (cents: number | undefined): string =>
  cents === undefined ? "—" : formatCents(cents);

const monthLabel = computed(() =>
  summary.value ? formatMonthKey(summary.value.month) : ""
);

const balanceCents = computed(() => summary.value?.totals.balance_cents ?? 0);

const balancePalette = computed(() => {
  if (balanceCents.value > 0) return "emerald";
  if (balanceCents.value < 0) return "rose";
  return "blue";
});

/** `monthly` vem do mais antigo ao atual: o mês anterior é o penúltimo. */
const previousMonth = computed(() => {
  const monthly = summary.value?.monthly ?? [];
  return monthly.length >= 2 ? monthly[monthly.length - 2] : null;
});

/** Variação contra o mês anterior. `higherIsGood` inverte a cor para despesas. */
const comparison = (
  field: "income_cents" | "expense_cents",
  higherIsGood: boolean
): Change | undefined => {
  const previous = previousMonth.value;
  if (!summary.value || !previous) return undefined;
  const label = formatMonthKey(previous.month);
  const change = percentChange(summary.value.totals[field], previous[field]);
  if (change === null) return { text: `Sem base em ${label}`, tone: "neutral" };
  if (change === 0) return { text: `0,0% vs. ${label}`, tone: "neutral" };
  const isUp = change > 0;
  return {
    text: `${formatSignedPercent(change)} vs. ${label}`,
    tone: isUp === higherIsGood ? "positive" : "negative",
  };
};

const incomeChange = computed(() => comparison("income_cents", true));
const expenseChange = computed(() => comparison("expense_cents", false));

const dueSoonNote = computed(() => {
  const due = summary.value?.due_soon;
  return due ? `${due.count} conta(s) nos próximos ${due.days} dias` : "";
});

const reloadAll = async () => {
  await loadSummary();
  if (summary.value) await loadCards(summary.value.month);
};

onMounted(reloadAll);
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-2xl font-bold tracking-tight">Dashboard</h2>
        <p v-if="monthLabel" class="text-sm text-muted-foreground">
          {{ monthLabel }}
        </p>
      </div>
    </div>

    <div
      v-if="error"
      class="flex flex-wrap items-center gap-3 text-sm text-red-500"
    >
      <p>{{ error }}</p>
      <Button variant="outline" size="sm" :disabled="loading" @click="reloadAll">
        Tentar novamente
      </Button>
    </div>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <DashboardKpiCard
        title="Saldo do mês"
        :value="money(summary?.totals.balance_cents)"
        :icon="Wallet"
        :palette="balancePalette"
        note="Receitas menos despesas"
        :loading="loading"
      />
      <DashboardKpiCard
        title="Receitas"
        :value="money(summary?.totals.income_cents)"
        :icon="ArrowUpRight"
        palette="emerald"
        :change="incomeChange"
        :loading="loading"
      />
      <DashboardKpiCard
        title="Despesas"
        :value="money(summary?.totals.expense_cents)"
        :icon="ArrowDownRight"
        palette="rose"
        :change="expenseChange"
        :loading="loading"
      />
      <DashboardKpiCard
        title="A vencer"
        :value="money(summary?.due_soon.amount_cents)"
        :icon="CalendarClock"
        palette="amber"
        :note="dueSoonNote"
        :loading="loading"
      />
    </div>

    <div
      v-if="summary || loading"
      class="grid grid-cols-1 gap-4 lg:grid-cols-3"
    >
      <DashboardBarChart
        class="lg:col-span-2"
        :monthly="summary?.monthly ?? []"
        :loading="loading"
      />
      <DashboardChartCategory
        :categories="summary?.expenses_by_category ?? []"
        :loading="loading"
      />
    </div>

    <div
      v-if="summary || loading"
      class="grid grid-cols-1 gap-4 lg:grid-cols-2"
    >
      <DashboardTransactions
        :transactions="summary?.recent_transactions ?? []"
        :loading="loading"
      />
      <DashboardCreditCards
        :cards="cards"
        :loading="cardsLoading"
        :error="cardsError"
      />
    </div>

    <div v-if="summary || loading">
      <DashboardUpcomingBills
        :items="summary?.due_soon.items ?? []"
        :count="summary?.due_soon.count ?? 0"
        :loading="loading"
      />
    </div>
  </div>
</template>
