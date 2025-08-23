<script setup lang="ts">
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogDescription,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

const props = defineProps<{
  isOpen: boolean;
  title: string;
  description: string;
  isLoading?: boolean;
}>();

const emit = defineEmits<{
  close: [];
  confirm: [];
}>();

const handleConfirm = () => {
  if (!props.isLoading) {
    emit("confirm");
  }
};
</script>

<template>
  <Dialog :open="isOpen" @update:open="emit('close')">
    <DialogContent class="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>Remover item?</DialogTitle>
      </DialogHeader>
      <DialogDescription>{{ props.description }}</DialogDescription>
      <DialogFooter>
        <Button type="button" variant="secondary" @click="emit('close')">
          Cancelar
        </Button>
        <Button
          variant="destructive"
          @click="handleConfirm"
          :disabled="isLoading"
        >
          <template v-if="isLoading">
            <div
              class="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-foreground"
            ></div>
            Excluindo...
          </template>
          <template v-else> Sim, excluir </template>
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
