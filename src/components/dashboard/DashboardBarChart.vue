<script setup lang="ts">
import { computed } from "vue";
import { getColorByName } from "@/helpers/colors";
import { useTheme } from "@/lib/theme";
import { Bar } from "vue-chartjs";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Skeleton } from "../ui/skeleton";
import type { DashboardMonth } from "@/types/dashboard";

const props = defineProps<{
  monthly: DashboardMonth[];
  loading: boolean;
}>();

const { isDark } = useTheme();

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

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

const hasData = computed(() =>
  props.monthly.some((item) => item.income_cents > 0 || item.expense_cents > 0)
);

const chartData = computed(() => ({
  labels: props.monthly.map((item) => monthLabel(item.month)),
  datasets: [
    {
      label: "Receitas",
      data: props.monthly.map((item) => item.income_cents / 100),
      borderColor: "rgb(34, 197, 94)",
      backgroundColor: getColorByName("green").background,
    },
    {
      label: "Despesas",
      data: props.monthly.map((item) => item.expense_cents / 100),
      borderColor: "rgb(239, 68, 68)",
      backgroundColor: getColorByName("red").background,
    },
  ],
}));

const chartOptions = computed(() => {
  const text = isDark.value ? "#cbd5e1" : "#525252";
  const grid = isDark.value ? "rgba(148, 163, 184, 0.15)" : "rgba(0, 0, 0, 0.1)";
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top" as const,
        labels: { color: text },
      },
    },
    scales: {
      x: { ticks: { color: text }, grid: { color: grid } },
      y: { ticks: { color: text }, grid: { color: grid } },
    },
  };
});
</script>

<template>
  <div class="col-span-2">
    <Card>
      <CardHeader>
        <CardTitle>Receitas x despesas</CardTitle>
        <CardDescription>Últimos 12 meses</CardDescription>
      </CardHeader>
      <CardContent>
        <div class="min-h-[350px]">
          <Skeleton v-if="loading" class="h-[350px] w-full" />
          <p
            v-else-if="!hasData"
            class="text-sm text-muted-foreground"
          >
            Sem lançamentos nos últimos 12 meses.
          </p>
          <Bar v-else :data="chartData" :options="chartOptions" />
        </div>
      </CardContent>
    </Card>
  </div>
</template>
