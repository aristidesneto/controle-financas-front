<script setup lang="ts">
import DashboardChartCategory from "@/components/dashboard/DashboardChartCategory.vue";
import DashboardCards from "../components/dashboard/DashboardCards.vue";
import DashboardChart from "../components/dashboard/DashboardChart.vue";
import DashboardTransactions from "../components/dashboard/DashboardTransactions.vue";

// Exemplo de dados - em um caso real, esses dados viriam de uma API
const dashboardData = {
  revenue: 15500,
  expenses: 9670,
};
</script>

<template>
  <div class="flex-1 space-y-4 p-8 pt-6 w-full">
    <div class="flex items-center justify-between space-y-2">
      <h2 class="text-3xl font-bold tracking-tight">Dashbdoard</h2>
    </div>
    <DashboardCards
      :revenue="dashboardData.revenue"
      :expenses="dashboardData.expenses"
    />
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <DashboardChart />
      <DashboardChartCategory />
    </div>
    <div class="grid grid-cols-2 gap-4">
      <DashboardTransactions />
      <DashboardTransactions />
    </div>
  </div>
</template>
