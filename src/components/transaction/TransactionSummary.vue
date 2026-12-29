<script setup lang="ts">
import { computed } from "vue";
import { formatCents } from "@/helpers/money";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Skeleton } from "../ui/skeleton";
import {
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  Wallet,
} from "lucide-vue-next";

const props = defineProps<{
  loading: boolean;
  incomeCents: number;
  expenseCents: number;
  /** Despesas do mês ainda não pagas (vencidas ou em aberto). */
  pendingExpenseCents: number;
  overdueExpenseCount: number;
}>();

const balanceCents = computed(() => props.incomeCents - props.expenseCents);

const balanceClass = computed(() => {
  if (balanceCents.value > 0) return "text-green-600";
  if (balanceCents.value < 0) return "text-red-600";
  return "text-foreground";
});

// Parte da receita comprometida com despesas. Sem receita, não há proporção a mostrar.
const expenseShare = computed(() =>
  props.incomeCents > 0 ? props.expenseCents / props.incomeCents : null
);

const sharePercent = computed(() =>
  expenseShare.value === null ? 0 : Math.round(expenseShare.value * 100)
);

const barWidth = computed(() => Math.min(sharePercent.value, 100));
</script>

<template>
  <Card class="h-full">
    <CardHeader>
      <CardTitle class="text-base font-medium">Resumo do mês</CardTitle>
    </CardHeader>
    <CardContent v-if="loading" class="space-y-5">
      <div class="space-y-2">
        <Skeleton class="h-4 w-16" />
        <Skeleton class="h-9 w-40" />
      </div>
      <div class="space-y-3">
        <Skeleton class="h-4 w-full" />
        <Skeleton class="h-4 w-full" />
        <Skeleton class="h-4 w-full" />
      </div>
    </CardContent>
    <CardContent v-else class="space-y-5">
      <div>
        <p class="flex items-center gap-2 text-sm text-muted-foreground">
          <Wallet class="h-4 w-4" />
          Saldo
        </p>
        <p
          class="mt-1 text-3xl font-semibold tabular-nums"
          :class="balanceClass"
        >
          {{ formatCents(balanceCents) }}
        </p>
      </div>

      <dl class="space-y-3 text-sm">
        <div class="flex items-center justify-between gap-2">
          <dt class="flex items-center gap-2 text-muted-foreground">
            <TrendingUp class="h-4 w-4" />
            Receitas
          </dt>
          <dd class="font-medium tabular-nums">
            {{ formatCents(incomeCents) }}
          </dd>
        </div>
        <div class="flex items-center justify-between gap-2">
          <dt class="flex items-center gap-2 text-muted-foreground">
            <TrendingDown class="h-4 w-4" />
            Despesas
          </dt>
          <dd class="font-medium tabular-nums">
            {{ formatCents(expenseCents) }}
          </dd>
        </div>
        <div class="flex items-center justify-between gap-2 border-t pt-3">
          <dt class="text-muted-foreground">A pagar</dt>
          <dd class="font-medium tabular-nums">
            {{ formatCents(pendingExpenseCents) }}
          </dd>
        </div>
      </dl>

      <div v-if="incomeCents > 0" class="space-y-1.5">
        <div class="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            class="h-full rounded-full transition-all"
            :class="expenseShare !== null && expenseShare > 1 ? 'bg-red-500/80' : 'bg-primary/60'"
            :style="{ width: `${barWidth}%` }"
          />
        </div>
        <p class="text-xs text-muted-foreground">
          {{ sharePercent }}% da receita comprometida com despesas
        </p>
      </div>

      <p
        v-if="overdueExpenseCount > 0"
        class="flex items-center gap-2 text-sm text-red-600"
      >
        <TriangleAlert class="h-4 w-4" />
        {{ overdueExpenseCount }} despesa(s) vencida(s)
      </p>
    </CardContent>
  </Card>
</template>
