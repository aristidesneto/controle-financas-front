<script setup lang="ts">
import { computed } from "vue";
import { LogOut } from "lucide-vue-next";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { UserResponse } from "@/types/user";

const props = defineProps<{
  user: UserResponse | null;
  userError: boolean;
}>();

const emit = defineEmits<{
  logout: [];
}>();

const initials = computed(() => props.user?.initials ?? "");
const displayName = computed(() => {
  if (props.user) return props.user.name;
  return props.userError ? "Erro ao carregar usuário" : "Carregando...";
});
const displayEmail = computed(() => props.user?.email ?? "");
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger
      aria-label="Menu do usuário"
      class="rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <Avatar class="size-8">
        <AvatarFallback>
          {{ initials }}
        </AvatarFallback>
      </Avatar>
    </DropdownMenuTrigger>
    <DropdownMenuContent class="min-w-56 rounded-lg" align="end" :side-offset="4">
      <DropdownMenuLabel class="p-0 font-normal">
        <div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
          <Avatar class="h-8 w-8 rounded-lg">
            <AvatarFallback class="rounded-lg">
              {{ initials }}
            </AvatarFallback>
          </Avatar>
          <div class="grid flex-1 text-left text-sm leading-tight">
            <span class="truncate font-semibold">{{ displayName }}</span>
            <span class="truncate text-xs">{{ displayEmail }}</span>
          </div>
        </div>
      </DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuItem @click="emit('logout')">
        <LogOut />
        Sair
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
