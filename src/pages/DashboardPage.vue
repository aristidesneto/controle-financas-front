<script setup lang="ts">
import { onMounted, ref } from "vue";
import DashboardChartCategory from "@/components/dashboard/DashboardChartCategory.vue";
import DashboardBarChart from "@/components/dashboard/DashboardBarChart.vue";
import DashboardTransactions from "@/components/dashboard/DashboardTransactions.vue";
import DashboardUpcomingBills from "@/components/dashboard/DashboardUpcomingBills.vue";
import CardResume from "@/components/cards/CardResume.vue";
import { DashboardService } from "@/services";
import type { DashboardSummary } from "@/types/dashboard";
import { formatCents } from "@/helpers/money";

const summary = ref<DashboardSummary | null>(null);
const loading = ref(false);
const error = ref("");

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

const money = (cents: number | undefined): string =>
  cents === undefined ? "—" : formatCents(cents);

onMounted(loadSummary);
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between space-y-2">
      <h2 class="text-3xl font-bold tracking-tight">Dashboard</h2>
    </div>
    <p v-if="error" class="text-sm text-red-500">{{ error }}</p>
    <p v-else-if="loading && !summary" class="text-sm text-muted-foreground">
      Carregando...
    </p>
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <CardResume
        title="Receita Total"
        :content="money(summary?.totals.income_cents)"
        content-description="Total de receita para o mês atual"
      />
      <CardResume
        title="Despesas Totais"
        :content="money(summary?.totals.expense_cents)"
        content-description="Total de despesas no mês atual"
      />
      <CardResume
        title="Saldo"
        :content="money(summary?.totals.balance_cents)"
        content-description="Saldo atual do mês"
      />
      <CardResume
        title="À Vencer"
        :content="money(summary?.due_soon.amount_cents)"
        :content-description="`Montante que está para vencer (até ${summary?.due_soon.days ?? 7} dias)`"
      />
    </div>
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <DashboardBarChart :monthly="summary?.monthly ?? []" />
      <DashboardChartCategory :categories="summary?.expenses_by_category ?? []" />
    </div>
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <DashboardTransactions :transactions="summary?.recent_transactions ?? []" />
      <DashboardUpcomingBills :items="summary?.due_soon.items ?? []" />
    </div>
  </div>
</template>
