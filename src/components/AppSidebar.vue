<script setup lang="ts">
import {
  CreditCard,
  LayoutDashboard,
  Receipt,
  Tags,
  Wallet,
} from "lucide-vue-next";
import NavUser from "@/components/NavUser.vue";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import type { UserResponse } from "@/types/user";

defineProps<{
  user: UserResponse | null;
  userError: boolean;
}>();

const emit = defineEmits<{
  logout: [];
}>();

const menuItems = [
  { title: "Dashboard", route: "dashboard", icon: LayoutDashboard },
  { title: "Lançamentos", route: "transactions", icon: Receipt },
  { title: "Cartões", route: "credit-cards", icon: CreditCard },
  { title: "Categorias", route: "categories", icon: Tags },
];
</script>

<template>
  <Sidebar collapsible="icon">
    <SidebarHeader>
      <div
        class="flex items-center gap-2 px-2 py-1.5 group-data-[collapsible=icon]:justify-center"
      >
        <div
          class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground"
        >
          <Wallet class="size-4" />
        </div>
        <div
          class="grid text-left text-sm leading-tight group-data-[collapsible=icon]:hidden"
        >
          <span class="truncate font-semibold">FControl</span>
          <span class="truncate text-xs text-muted-foreground">
            Controle financeiro
          </span>
        </div>
      </div>
    </SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <SidebarMenu>
          <SidebarMenuItem v-for="item in menuItems" :key="item.route">
            <SidebarMenuButton as-child :tooltip="item.title">
              <RouterLink :to="{ name: item.route }">
                <component :is="item.icon" />
                <span>{{ item.title }}</span>
              </RouterLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>
    <SidebarFooter>
      <NavUser
        :user="user"
        :user-error="userError"
        @logout="emit('logout')"
      />
    </SidebarFooter>
    <SidebarRail />
  </Sidebar>
</template>
