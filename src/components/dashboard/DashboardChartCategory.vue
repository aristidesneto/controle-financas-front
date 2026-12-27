<script setup lang="ts">
import { computed } from "vue";
import { Pie } from "vue-chartjs";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import type { DashboardCategoryExpense } from "@/types/dashboard";

const props = defineProps<{
  categories: DashboardCategoryExpense[];
}>();

ChartJS.register(
  CategoryScale,
  LinearScale,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const chartData = computed(() => ({
  labels: props.categories.map((category) => category.name),
  datasets: [
    {
      backgroundColor: props.categories.map((category) => category.color),
      data: props.categories.map((category) => category.amount_cents / 100),
    },
  ],
}));

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "top" as const,
    },
  },
};
</script>

<template>
  <div class="">
    <Card>
      <CardHeader>
        <CardTitle>Visão Despesas por Categorias</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="min-h-[350px]">
          <p
            v-if="categories.length === 0"
            class="text-sm text-muted-foreground"
          >
            Sem despesas no mês.
          </p>
          <Pie v-else :data="chartData" :options="chartOptions" />
        </div>
      </CardContent>
    </Card>
  </div>
</template>
