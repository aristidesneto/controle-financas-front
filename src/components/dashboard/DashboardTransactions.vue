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

interface Transaction {
  id: number;
  date: string;
  description: string;
  category: string;
  amount: number;
  type: "income" | "expense";
}

const transactions: Transaction[] = [
  {
    id: 1,
    date: "2023-08-01",
    description: "Salário",
    category: "Receita",
    amount: 5500,
    type: "income",
  },
  {
    id: 2,
    date: "2023-08-02",
    description: "Aluguel",
    category: "Moradia",
    amount: 1800,
    type: "expense",
  },
  {
    id: 3,
    date: "2023-08-02",
    description: "Supermercado",
    category: "Alimentação",
    amount: 650,
    type: "expense",
  },
  {
    id: 4,
    date: "2023-08-03",
    description: "Freelance",
    category: "Receita Extra",
    amount: 1200,
    type: "income",
  },
  {
    id: 5,
    date: "2023-08-04",
    description: "Internet",
    category: "Utilidades",
    amount: 120,
    type: "expense",
  },
];

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("pt-BR");
};

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
};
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
              <!-- <TableHead>Categoria</TableHead> -->
              <TableHead class="text-right">Valor</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="transaction in transactions" :key="transaction.id">
              <TableCell>{{ formatDate(transaction.date) }}</TableCell>
              <TableCell>{{ transaction.description }}</TableCell>
              <!-- <TableCell>{{ transaction.category }}</TableCell> -->
              <TableCell
                class="text-right"
                :class="
                  transaction.type === 'income'
                    ? 'text-green-600'
                    : 'text-red-600'
                "
              >
                {{ formatCurrency(transaction.amount) }}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  </div>
</template>
