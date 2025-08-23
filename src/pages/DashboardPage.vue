<script setup lang="ts">
import DashboardChartCategory from "@/components/dashboard/DashboardChartCategory.vue";
import DashboardBarChart from "../components/dashboard/DashboardBarChart.vue";
import DashboardTransactions from "../components/dashboard/DashboardTransactions.vue";
import CardComponent from "../components/cards/CardComponent.vue";
import { calculateBalance, formatCurrency } from "@/helpers/money";
import CardResume from "@/components/cards/CardResume.vue";

const apiResponse = {
  revenue: 12345.67,
  expenses: 9454.02,
};
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between space-y-2">
      <h2 class="text-3xl font-bold tracking-tight">Dashbdoard</h2>
    </div>
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <CardResume
        title="Receita Total"
        :content="formatCurrency(apiResponse.revenue)"
        content-description="Total de receita para o mês atual"
      />
      <CardResume
        title="Despesas Totais"
        :content="formatCurrency(apiResponse.expenses)"
        content-description="Total de despesas no mês atual"
      />
      <CardResume
        title="Saldo"
        :content="
          formatCurrency(
            calculateBalance(apiResponse.revenue, apiResponse.expenses)
          )
        "
        content-description="Saldo atual do mês"
      />
      <CardResume
        title="À Vencer"
        :content="formatCurrency(124.33)"
        content-description="Montante que está para vencer (até 7 dias)"
      />
    </div>
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <DashboardBarChart />
      <DashboardChartCategory />
    </div>
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <DashboardTransactions />
      <DashboardTransactions />
    </div>
  </div>
</template>
