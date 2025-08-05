<script setup lang="ts">
import { ref, computed } from "vue";
import type { Transaction, TransactionFormData } from "@/types/transaction";
import { transactionCategories } from "@/types/transaction";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";

const props = defineProps<{
  isOpen: boolean;
  transaction?: Transaction;
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "save", data: TransactionFormData): void;
}>();

const formData = ref<TransactionFormData>({
  description: props.transaction?.description ?? "",
  amount: props.transaction?.amount ?? 0,
  type: props.transaction?.type ?? "expense",
  category: props.transaction?.category ?? "",
  date: props.transaction?.date ?? new Date().toISOString().split("T")[0],
  notes: props.transaction?.notes ?? "",
});

const categories = computed(() => transactionCategories[formData.value.type]);

const handleSubmit = () => {
  emit("save", formData.value);
  emit("close");
};
</script>

<template>
  <Dialog :open="isOpen" @update:open="emit('close')">
    <DialogContent class="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle
          >{{ transaction ? "Editar" : "Novo" }} Lançamento</DialogTitle
        >
      </DialogHeader>
      <Form @submit.prevent="handleSubmit">
        <div class="grid gap-4 py-4">
          <FormField name="type">
            <FormItem class="flex flex-col">
              <FormLabel>Tipo</FormLabel>
              <FormControl>
                <Select v-model="formData.type">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="income">Receita</SelectItem>
                    <SelectItem value="expense">Despesa</SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          </FormField>

          <FormField name="description">
            <FormItem>
              <FormLabel>Descrição</FormLabel>
              <FormControl>
                <Input
                  v-model="formData.description"
                  placeholder="Digite a descrição"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          </FormField>

          <FormField name="amount">
            <FormItem>
              <FormLabel>Valor</FormLabel>
              <FormControl>
                <Input
                  v-model="formData.amount"
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          </FormField>

          <FormField name="category">
            <FormItem>
              <FormLabel>Categoria</FormLabel>
              <FormControl>
                <Select v-model="formData.category">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      v-for="category in categories"
                      :key="category"
                      :value="category"
                    >
                      {{ category }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          </FormField>

          <FormField name="date">
            <FormItem>
              <FormLabel>Data</FormLabel>
              <FormControl>
                <Input v-model="formData.date" type="date" />
              </FormControl>
              <FormMessage />
            </FormItem>
          </FormField>

          <FormField name="notes">
            <FormItem>
              <FormLabel>Observações</FormLabel>
              <FormControl>
                <Input
                  v-model="formData.notes"
                  placeholder="Observações (opcional)"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          </FormField>
        </div>

        <DialogFooter>
          <Button type="submit" :variant="transaction ? 'default' : 'default'">
            {{ transaction ? "Salvar" : "Adicionar" }}
          </Button>
        </DialogFooter>
      </Form>
    </DialogContent>
  </Dialog>
</template>
