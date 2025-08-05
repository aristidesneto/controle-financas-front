<script setup lang="ts">
import type { Category } from "@/types/category";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";

const props = defineProps<{
  categories: Category[];
}>();

const emit = defineEmits<{
  edit: [category: Category];
  delete: [category: Category];
}>();

const typeLabel = {
  income: "Receita",
  expense: "Despesa",
};
</script>

<template>
  <div class="rounded-md border">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nome</TableHead>
          <TableHead>Cor</TableHead>
          <TableHead>Tipo</TableHead>
          <TableHead class="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="category in categories" :key="category.id">
          <TableCell>{{ category.name }}</TableCell>
          <TableCell>
            <div class="flex items-center gap-2">
              <div
                class="h-4 w-4 rounded-full"
                :style="{
                  backgroundColor: category.color,
                }"
              />
              {{ category.color }}
            </div>
          </TableCell>
          <TableCell>{{ typeLabel[category.type] }}</TableCell>
          <TableCell class="text-right">
            <Button variant="ghost" size="icon" @click="emit('edit', category)">
              ✏️
            </Button>
            <Button
              variant="ghost"
              size="icon"
              @click="emit('delete', category)"
            >
              🗑️
            </Button>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </div>
</template>
