<script setup lang="ts">
import { ref } from "vue";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const props = defineProps<{
  isOpen: boolean;
  title: string;
  description: string;
  isLoading?: boolean;
}>();

const emit = defineEmits<{
  confirm: [];
  close: [];
}>();

const handleConfirm = () => {
  if (!props.isLoading) {
    emit("confirm");
  }
};
</script>

<template>
  <Dialog :open="isOpen" @update:open="emit('close')">
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{{ title }}</DialogTitle>
        <DialogDescription>{{ description }}</DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <Button variant="outline" @click="emit('close')" :disabled="isLoading">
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
