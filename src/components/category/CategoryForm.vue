<script setup lang="ts">
import { computed } from "vue";
import type { Category, CategoryFormData } from "@/types/category";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "vee-validate";
import * as z from "zod";
import { toTypedSchema } from "@vee-validate/zod";

const props = defineProps<{
  isOpen: boolean;
  category?: Category;
}>();

const emit = defineEmits<{
  close: [];
  save: [data: CategoryFormData];
}>();

const formSchema = toTypedSchema(
  z.object({
    name: z.string().min(1, "Nome é obrigatório"),
    color: z.string().min(1, "Cor é obrigatória"),
    type: z.enum(["income", "expense"], {
      required_error: "Tipo é obrigatório",
    }),
  })
);

const form = useForm({
  validationSchema: formSchema,
  initialValues: {
    name: props.category?.name ?? "",
    color: props.category?.color ?? "#000000",
    type: props.category?.type ?? "expense",
  },
});

const onSubmit = form.handleSubmit((values) => {
  emit("save", values);
  emit("close");
  form.resetForm();
});

const title = computed(() =>
  props.category ? "Editar Categoria" : "Nova Categoria"
);
</script>

<template>
  <Dialog :open="isOpen" @update:open="emit('close')">
    <DialogContent class="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>{{ title }}</DialogTitle>
      </DialogHeader>
      <form @submit="onSubmit" class="grid gap-4 py-4">
        <div class="grid gap-2">
          <Input
            id="name"
            v-model="form.name"
            placeholder="Nome da categoria"
            :error="form.errors.name"
          />
        </div>
        <div class="grid gap-2">
          <Input
            id="color"
            v-model="form.color"
            type="color"
            :error="form.errors.color"
          />
        </div>
        <div class="grid gap-2">
          <Select v-model="form.type" :error="form.errors.type">
            <SelectTrigger>
              <SelectValue placeholder="Selecione o tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="income">Receita</SelectItem>
              <SelectItem value="expense">Despesa</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button type="button" variant="secondary" @click="emit('close')">
            Cancelar
          </Button>
          <Button type="submit">Salvar</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
