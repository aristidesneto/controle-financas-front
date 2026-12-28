<script setup lang="ts">
import { ref, watch } from "vue";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { DeleteScope } from "@/types/transaction";

const props = defineProps<{
  isOpen: boolean;
  name: string;
  isRecurring: boolean;
  isLoading?: boolean;
}>();

const emit = defineEmits<{
  close: [];
  confirm: [scope: DeleteScope];
}>();

const scope = ref<DeleteScope>("one");

// Escopo volta ao padrão (só esta ocorrência) a cada abertura.
watch(
  () => props.isOpen,
  (open) => {
    if (open) scope.value = "one";
  }
);

const scopeOptions: { value: DeleteScope; label: string }[] = [
  { value: "one", label: "Somente esta ocorrência" },
  { value: "future", label: "Esta e as próximas" },
  { value: "all", label: "Toda a série" },
];

const handleConfirm = () => {
  if (props.isLoading) return;
  emit("confirm", props.isRecurring ? scope.value : "one");
};
</script>

<template>
  <Dialog :open="isOpen" @update:open="emit('close')">
    <DialogContent class="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>Remover lançamento?</DialogTitle>
        <DialogDescription>
          Tem certeza que deseja excluir o lançamento '{{ name }}'? Esta ação
          não pode ser desfeita.
        </DialogDescription>
      </DialogHeader>

      <fieldset v-if="isRecurring" class="grid gap-2">
        <legend class="mb-2 text-sm font-medium">
          Quais ocorrências remover?
        </legend>
        <label
          v-for="option in scopeOptions"
          :key="option.value"
          class="flex min-h-11 items-center gap-3 text-sm"
        >
          <input
            v-model="scope"
            type="radio"
            name="delete-scope"
            :value="option.value"
            class="size-4"
          />
          {{ option.label }}
        </label>
      </fieldset>

      <DialogFooter>
        <Button type="button" variant="secondary" @click="emit('close')">
          Cancelar
        </Button>
        <Button
          variant="destructive"
          :disabled="isLoading"
          @click="handleConfirm"
        >
          {{ isLoading ? "Excluindo..." : "Sim, excluir" }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
