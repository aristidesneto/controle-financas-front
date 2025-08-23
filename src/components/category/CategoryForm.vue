<script setup lang="ts">
import { computed, watch } from "vue";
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
import * as yup from "yup";

const props = defineProps<{
  isOpen: boolean;
  category?: Category;
}>();

const emit = defineEmits<{
  close: [];
  save: [data: CategoryFormData];
}>();

const { handleSubmit, errors, defineField, setFieldValue } = useForm({
  validationSchema: yup.object({
    name: yup.string().required("Nome é obrigatório"),
    color: yup.string().required("Cor é obrigatória"),
    type: yup
      .string()
      .oneOf(["income", "expense"], "Tipo inválido")
      .required("Tipo é obrigatório"),
  }),
});

const [name, nameAttrs] = defineField("name");
const [color, colorAttrs] = defineField("color");
const [type, typeAttrs] = defineField("type");

// Watch para atualizar os campos quando a categoria mudar
watch(
  () => props.category,
  async (newCategory) => {
    if (newCategory) {
      await setFieldValue("name", newCategory.name);
      await setFieldValue("color", newCategory.color);
      await setFieldValue("type", newCategory.type);
    } else {
      await setFieldValue("name", "");
      await setFieldValue("color", "#000000");
      await setFieldValue("type", "expense");
    }
  },
  { immediate: true }
);

const onSubmit = handleSubmit((values) => {
  const formData: CategoryFormData = {
    user_id: "688aa3140bd767731a705ce4",
    name: values.name,
    color: values.color,
    type: values.type as "income" | "expense",
  };
  emit("save", formData);
  emit("close");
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
            v-bind="nameAttrs"
            v-model="name"
            placeholder="Nome da categoria"
          />
          <div>{{ errors.name }}</div>
        </div>
        <div class="grid gap-2">
          <Input id="color" v-bind="colorAttrs" v-model="color" type="color" />
          <div>{{ errors.color }}</div>
        </div>
        <div class="grid gap-2">
          <Select id="type" v-model="type" v-bind="typeAttrs">
            <SelectTrigger>
              <SelectValue placeholder="Selecione o tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="income">Receita</SelectItem>
              <SelectItem value="expense">Despesa</SelectItem>
            </SelectContent>
          </Select>
          <div>{{ errors.type }}</div>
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
