<script setup lang="ts">
import { computed } from "vue";
import { Doughnut } from "vue-chartjs";
import { Chart as ChartJS, ArcElement, Tooltip, type TooltipItem } from "chart.js";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Skeleton } from "../ui/skeleton";
import type { DashboardCategoryExpense } from "@/types/dashboard";
import { formatCents } from "@/helpers/money";

const props = defineProps<{
  categories: DashboardCategoryExpense[];
  loading: boolean;
}>();

ChartJS.register(ArcElement, Tooltip);

const totalCents = computed(() =>
  props.categories.reduce((sum, category) => sum + category.amount_cents, 0)
);

const shareOf = (amountCents: number): string =>
  totalCents.value === 0
    ? "0%"
    : `${Math.round((amountCents / totalCents.value) * 100)}%`;

const chartData = computed(() => ({
  labels: props.categories.map((category) => category.name),
  datasets: [
    {
      backgroundColor: props.categories.map((category) => category.color),
      data: props.categories.map((category) => category.amount_cents / 100),
      borderWidth: 0,
      hoverOffset: 6,
    },
  ],
}));

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: "68%",
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (context: TooltipItem<"doughnut">): string => {
          const category = props.categories[context.dataIndex];
          return `${category.name}: ${formatCents(category.amount_cents)} (${shareOf(category.amount_cents)})`;
        },
      },
    },
  },
};
</script>

<template>
  <Card>
    <CardHeader>
      <CardTitle>Despesas por categoria</CardTitle>
      <CardDescription>Distribuição dos gastos do mês</CardDescription>
    </CardHeader>
    <CardContent class="space-y-5">
      <Skeleton v-if="loading" class="mx-auto size-48 rounded-full" />
      <p
        v-else-if="categories.length === 0"
        class="py-10 text-center text-sm text-muted-foreground"
      >
        Sem despesas no mês.
      </p>
      <template v-else>
        <div class="relative mx-auto h-48 w-48">
          <Doughnut :data="chartData" :options="chartOptions" />
        </div>
        <ul class="space-y-3">
          <li
            v-for="category in categories"
            :key="category.category_id"
            class="flex items-center gap-3 text-sm"
          >
            <span
              class="size-2.5 shrink-0 rounded-full"
              :style="{ backgroundColor: category.color }"
            />
            <span class="flex-1 truncate">{{ category.name }}</span>
            <span class="text-xs text-muted-foreground">{{ shareOf(category.amount_cents) }}</span>
            <span class="w-28 text-right font-medium tabular-nums">
              {{ formatCents(category.amount_cents) }}
            </span>
          </li>
        </ul>
      </template>
    </CardContent>
  </Card>
</template>
