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
import type { DashboardRecentTransaction } from "@/types/dashboard";
import { formatCents, formatDate } from "@/helpers/money";

defineProps<{
  transactions: DashboardRecentTransaction[];
}>();
</script>

<template>
  <div class="col-span-1">
    <Card>
      <CardHeader>
        <CardTitle>Últimos Lançamentos</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableCaption
            >Lista dos últimos lançamentos financeiros.</TableCaption
          >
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
                class="text-right"
                :class="
                  transaction.type === 'income'
                    ? 'text-green-600'
                    : 'text-red-600'
                "
              >
                {{ formatCents(transaction.amount_cents) }}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  </div>
</template>
