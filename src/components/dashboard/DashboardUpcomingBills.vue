<script setup lang="ts">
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
import type { DashboardDueItem } from "@/types/dashboard";
import { formatCents, formatDate } from "@/helpers/money";
import { daysUntil, dueLabel } from "@/helpers/dueDate";
import { toIsoDate } from "@/helpers/transactionOccurrences";

defineProps<{
  items: DashboardDueItem[];
  /** Total de vencimentos na janela; `items` traz só os mais próximos. */
  count: number;
  loading: boolean;
}>();

const todayIso = toIsoDate(new Date());

const relativeDue = (dueDate: string): string =>
  dueLabel(daysUntil(dueDate, todayIso));
</script>

<template>
  <div class="col-span-1">
    <Card>
      <CardHeader>
        <CardTitle>Próximos Vencimentos</CardTitle>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="space-y-2">
          <Skeleton v-for="n in 5" :key="n" class="h-8 w-full" />
        </div>
        <p
          v-else-if="items.length === 0"
          class="text-sm text-muted-foreground"
        >
          Nenhuma despesa a vencer no período.
        </p>
        <template v-else>
          <Table>
            <TableCaption>Despesas não pagas a vencer, da mais próxima.</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Vencimento</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead class="text-right">Valor</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow
                v-for="item in items"
                :key="`${item.id}-${item.due_date}`"
              >
                <TableCell>
                  <p>{{ formatDate(item.due_date) }}</p>
                  <p class="text-xs text-muted-foreground">
                    {{ relativeDue(item.due_date) }}
                  </p>
                </TableCell>
                <TableCell>{{ item.description }}</TableCell>
                <TableCell class="text-right font-medium tabular-nums">
                  {{ formatCents(item.amount_cents) }}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
          <p v-if="count > items.length" class="mt-3 text-xs text-muted-foreground">
            Mostrando {{ items.length }} de {{ count }} vencimentos.
          </p>
        </template>
      </CardContent>
    </Card>
  </div>
</template>
