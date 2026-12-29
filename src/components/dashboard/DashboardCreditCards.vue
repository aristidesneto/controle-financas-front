<script setup lang="ts">
import { RouterLink } from "vue-router";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Skeleton } from "../ui/skeleton";
import { formatCents, formatDate } from "@/helpers/money";
import type { CreditCardSummary, InvoiceStatus } from "@/types/creditCard";

const props = defineProps<{
  cards: CreditCardSummary[];
  loading: boolean;
  error: boolean;
}>();

const statusLabels: Record<InvoiceStatus, string> = {
  empty: "Vazia",
  unpaid: "Em aberto",
  partial: "Parcialmente paga",
  paid: "Paga",
};

const statusClass: Record<InvoiceStatus, string> = {
  empty: "bg-muted text-muted-foreground",
  unpaid: "bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300",
  partial: "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
  paid: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
};

const usedPercent = (card: CreditCardSummary): number =>
  card.limit_cents
    ? Math.min(100, Math.round((card.used_limit_cents / card.limit_cents) * 100))
    : 0;

const barClass = (percent: number): string => {
  if (percent >= 90) return "bg-rose-500";
  if (percent >= 70) return "bg-amber-500";
  return "bg-emerald-500";
};

const totalInvoicesCents = (): number =>
  props.cards.reduce((sum, card) => sum + card.invoice_total_cents, 0);
</script>

<template>
  <Card>
    <CardHeader>
      <CardTitle>Cartões de crédito</CardTitle>
      <CardDescription>Faturas e limite do mês</CardDescription>
    </CardHeader>
    <CardContent class="space-y-5">
      <div v-if="loading" class="space-y-3">
        <Skeleton class="h-9 w-40" />
        <Skeleton class="h-20 w-full" />
        <Skeleton class="h-20 w-full" />
      </div>
      <p v-else-if="error" class="text-sm text-red-500">
        Não foi possível carregar os cartões.
      </p>
      <p v-else-if="cards.length === 0" class="py-6 text-center text-sm text-muted-foreground">
        Nenhum cartão cadastrado.
      </p>
      <template v-else>
        <div>
          <p class="text-3xl font-bold tracking-tight tabular-nums">
            {{ formatCents(totalInvoicesCents()) }}
          </p>
          <p class="text-sm text-muted-foreground">total das faturas em {{ cards.length }} cartão(ões)</p>
        </div>
        <ul class="space-y-3">
          <li
            v-for="card in cards"
            :key="card.credit_card_id"
            class="rounded-xl border bg-card p-4 transition-colors hover:bg-muted/40"
          >
            <RouterLink
              :to="{ name: 'credit-card-detail', params: { id: card.credit_card_id }, query: { month: card.invoice_month } }"
              class="block space-y-3"
            >
              <div class="flex items-center justify-between gap-2">
                <p class="flex items-center gap-2 font-semibold">
                  {{ card.name }}
                </p>
                <span
                  class="rounded-full px-2 py-0.5 text-xs font-medium"
                  :class="statusClass[card.invoice_status]"
                >
                  {{ statusLabels[card.invoice_status] }}
                </span>
              </div>
              <div class="flex items-end justify-between gap-2 text-sm">
                <div>
                  <p class="text-lg font-semibold tabular-nums">{{ formatCents(card.invoice_total_cents) }}</p>
                  <p class="text-xs text-muted-foreground">vence {{ formatDate(card.due_date) }}</p>
                </div>
                <p v-if="card.limit_cents" class="text-right text-xs text-muted-foreground">
                  {{ usedPercent(card) }}% do limite
                </p>
              </div>
              <div v-if="card.limit_cents" class="space-y-1">
                <div class="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    class="h-full rounded-full transition-all"
                    :class="barClass(usedPercent(card))"
                    :style="{ width: `${usedPercent(card)}%` }"
                  />
                </div>
                <p class="text-xs text-muted-foreground">
                  {{ formatCents(card.used_limit_cents) }} de {{ formatCents(card.limit_cents) }} usados
                </p>
              </div>
              <p v-else class="text-xs text-muted-foreground">Sem limite informado</p>
            </RouterLink>
          </li>
        </ul>
      </template>
    </CardContent>
  </Card>
</template>
