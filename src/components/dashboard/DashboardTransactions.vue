<script setup lang="ts">
import { RouterLink } from "vue-router";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Skeleton } from "../ui/skeleton";
import type { DashboardRecentTransaction } from "@/types/dashboard";
import { formatCents, formatDate } from "@/helpers/money";

defineProps<{
  transactions: DashboardRecentTransaction[];
  loading: boolean;
}>();
</script>

<template>
  <div class="col-span-1">
    <Card>
      <CardHeader>
        <CardTitle>Últimos Lançamentos</CardTitle>
      </CardHeader>
      <CardContent class="space-y-4">
        <div v-if="loading" class="space-y-2">
          <Skeleton v-for="n in 5" :key="n" class="h-8 w-full" />
        </div>
        <p
          v-else-if="transactions.length === 0"
          class="text-sm text-muted-foreground"
        >
          Nenhum lançamento neste mês.
        </p>
        <Table v-else>
          <TableCaption>Lista dos últimos lançamentos financeiros.</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead class="text-right">Valor</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="transaction in transactions" :key="transaction.id">
              <TableCell>{{ formatDate(transaction.transaction_date) }}</TableCell>
              <TableCell>{{ transaction.description }}</TableCell>
              <TableCell
                class="text-right font-medium tabular-nums"
                :class="
                  transaction.type === 'income'
                    ? 'text-green-600'
                    : 'text-red-600'
                "
              >
                {{ transaction.type === "income" ? "+" : "−" }}
                {{ formatCents(transaction.amount_cents) }}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <RouterLink
          :to="{ name: 'transactions' }"
          class="text-sm text-muted-foreground hover:underline"
        >
          Ver todos os lançamentos
        </RouterLink>
      </CardContent>
    </Card>
  </div>
</template>
