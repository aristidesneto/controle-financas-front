<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import AppSidebar from "@/components/AppSidebar.vue";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import NavUser from "@/components/NavUser.vue";
import ThemeToggle from "@/components/ThemeToggle.vue";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AuthService } from "@/services";
import { clearToken } from "@/lib/session";
import type { UserResponse } from "@/types/user";

const router = useRouter();
const route = useRoute();

const pageTitle = computed(() => route.meta.title ?? "");
const user = ref<UserResponse | null>(null);
const userError = ref(false);

onMounted(async () => {
  try {
    user.value = await AuthService.me();
  } catch {
    userError.value = true;
  }
});

async function handleLogout() {
  try {
    await AuthService.logout();
  } catch {
    // Mesmo com falha no servidor, a sessão local é encerrada.
  } finally {
    clearToken();
    await router.push({ name: "login" });
  }
}
</script>

<template>
  <div>
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header
          class="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12"
        >
          <div class="flex items-center gap-2 px-4">
            <SidebarTrigger class="-ml-1" />
            <Separator orientation="vertical" class="mr-2 h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbPage>{{ pageTitle }}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <div class="ml-auto flex items-center gap-2 px-4">
            <ThemeToggle />
            <NavUser
              :user="user"
              :user-error="userError"
              @logout="handleLogout"
            />
          </div>
        </header>
        <div class="flex flex-1 flex-col p-8 pt-6 w-full">
          <RouterView />
        </div>
      </SidebarInset>
    </SidebarProvider>
  </div>
</template>
