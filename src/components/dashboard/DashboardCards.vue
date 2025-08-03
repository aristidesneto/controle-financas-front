<script setup lang="ts">
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { computed } from "vue";

const props = defineProps<{
  revenue: number;
  expenses: number;
}>();

const balance = computed(() => props.revenue - props.expenses);
const savingsRate = computed(() =>
  (((props.revenue - props.expenses) / props.revenue) * 100).toFixed(1)
);

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
};
</script>

<template>
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
    <Card class="min-h-[150px] flex flex-col">
      <CardHeader
        class="flex flex-row items-center justify-between space-y-0 pb-2"
      >
        <CardTitle class="text-sm font-medium">Receita Total</CardTitle>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          class="h-4 w-4 text-green-600"
        >
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      </CardHeader>
      <CardContent>
        <div class="text-2xl font-bold">{{ formatCurrency(revenue) }}</div>
        <p class="text-xs text-muted-foreground">
          +20.1% em relação ao mês anterior
        </p>
      </CardContent>
    </Card>
    <Card class="min-h-[150px] flex flex-col">
      <CardHeader
        class="flex flex-row items-center justify-between space-y-0 pb-2"
      >
        <CardTitle class="text-sm font-medium">Despesas Totais</CardTitle>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          class="h-4 w-4 text-red-600"
        >
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      </CardHeader>
      <CardContent>
        <div class="text-2xl font-bold">{{ formatCurrency(expenses) }}</div>
        <p class="text-xs text-muted-foreground">
          +10.5% em relação ao mês anterior
        </p>
      </CardContent>
    </Card>
    <Card class="min-h-[150px] flex flex-col">
      <CardHeader
        class="flex flex-row items-center justify-between space-y-0 pb-2"
      >
        <CardTitle class="text-sm font-medium">Saldo</CardTitle>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          class="h-4 w-4 text-blue-600"
        >
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      </CardHeader>
      <CardContent>
        <div class="text-2xl font-bold">{{ formatCurrency(balance) }}</div>
        <p class="text-xs text-muted-foreground">
          +4.3% em relação ao mês anterior
        </p>
      </CardContent>
    </Card>
    <Card class="min-h-[150px] flex flex-col">
      <CardHeader>
        <CardTitle class="text-sm font-medium">Lançamentos À Vencer</CardTitle>
        <CardDescription
          >Os lançamentos abaixo estão próximos de vencer</CardDescription
        >
      </CardHeader>
      <CardContent>
        <div class="text-2xl font-bold">{{ savingsRate }}%</div>
        <p class="text-xs text-muted-foreground">
          +2.4% em relação ao mês anterior
        </p>
      </CardContent>
    </Card>
  </div>
</template>
