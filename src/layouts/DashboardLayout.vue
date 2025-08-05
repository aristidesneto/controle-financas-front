<script setup lang="ts">
import AppSidebar from "@/components/AppSidebar.vue";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
</script>

<template>
  <div>
    <SidebarProvider>
      <AppSidebar />
      <main class="flex flex-1 flex-col">
        <SidebarTrigger />
        <RouterView />
      </main>
    </SidebarProvider>
  </div>
</template>
