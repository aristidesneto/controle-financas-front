<script setup lang="ts">
import { computed } from "vue";
import { getColorByName } from "@/helpers/colors";
import { Bar } from "vue-chartjs";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import type { DashboardMonth } from "@/types/dashboard";

const props = defineProps<{
  monthly: DashboardMonth[];
}>();

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

/** "2026-01" -> "Jan/2026" */
const monthLabel = (key: string): string => {
  const [year, month] = key.split("-").map(Number);
  const short = new Intl.DateTimeFormat("pt-BR", {
    month: "short",
    timeZone: "UTC",
  })
    .format(new Date(Date.UTC(year, month - 1, 1)))
    .replace(".", "");
  return `${short.charAt(0).toUpperCase()}${short.slice(1)}/${year}`;
};

const chartData = computed(() => ({
  labels: props.monthly.map((item) => monthLabel(item.month)),
  datasets: [
    {
      label: "Receitas",
      data: props.monthly.map((item) => item.income_cents / 100),
      borderColor: "rgb(34, 197, 94)",
      backgroundColor: getColorByName("green").background,
      tension: 0.4,
    },
    {
      label: "Despesas",
      data: props.monthly.map((item) => item.expense_cents / 100),
      borderColor: "rgb(239, 68, 68)",
      backgroundColor: getColorByName("red").background,
      tension: 0.4,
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
  <div class="col-span-2">
    <Card>
      <CardHeader>
        <CardTitle>Visão Receitas x Despesas</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="min-h-[350px]">
          <Bar :data="chartData" :options="chartOptions" />
        </div>
      </CardContent>
    </Card>
  </div>
</template>
