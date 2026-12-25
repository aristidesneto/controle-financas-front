<script lang="ts">
export const description = "A two column login page with a cover image.";
</script>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import { GalleryVerticalEnd } from "lucide-vue-next";
import LoginForm from "@/components/LoginForm.vue";
import { AuthService } from "@/services";
import { setToken } from "@/lib/session";
import type { LoginCredentials } from "@/types/auth";

const router = useRouter();
const isLoading = ref(false);
const errorMessage = ref<string | null>(null);

function getLoginErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err) && err.response?.status === 401) {
    return "E-mail ou senha inválidos.";
  }
  return "Não foi possível entrar. Tente novamente.";
}

async function handleLogin(credentials: LoginCredentials) {
  try {
    isLoading.value = true;
    errorMessage.value = null;
    const session = await AuthService.login(credentials);
    setToken(session.access_token);
    await router.push({ name: "dashboard" });
  } catch (err) {
    errorMessage.value = getLoginErrorMessage(err);
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <div class="grid min-h-svh lg:grid-cols-2">
    <div class="flex flex-col gap-4 p-6 md:p-10">
      <div class="flex justify-center gap-2 md:justify-start">
        <a href="#" class="flex items-center gap-2 font-medium">
          <div
            class="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-primary-foreground"
          >
            <GalleryVerticalEnd class-name="size-4" />
          </div>
          Acme Inc.
        </a>
      </div>
      <div class="flex flex-1 items-center justify-center">
        <div class="w-full max-w-xs">
          <LoginForm
            :is-loading="isLoading"
            :error-message="errorMessage"
            @submit="handleLogin"
          />
        </div>
      </div>
    </div>
    <div class="relative hidden bg-muted lg:block">
      <img
        src="../assets/bg.jpg"
        alt="Image"
        class="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
      />
    </div>
  </div>
</template>
