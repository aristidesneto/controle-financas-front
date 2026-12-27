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
import type { DashboardDueItem } from "@/types/dashboard";
import { formatCents, formatDate } from "@/helpers/money";

defineProps<{
  items: DashboardDueItem[];
}>();
</script>

<template>
  <div class="col-span-1">
    <Card>
      <CardHeader>
        <CardTitle>Próximos Vencimentos</CardTitle>
      </CardHeader>
      <CardContent>
        <p
          v-if="items.length === 0"
          class="text-sm text-muted-foreground"
        >
          Nenhuma despesa a vencer na janela.
        </p>
        <Table v-else>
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
              <TableCell>{{ formatDate(item.due_date) }}</TableCell>
              <TableCell>{{ item.description }}</TableCell>
              <TableCell class="text-right">
                {{ formatCents(item.amount_cents) }}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  </div>
</template>
