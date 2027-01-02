<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import { Wallet } from "lucide-vue-next";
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
      <div class="flex flex-1 items-center justify-center">
        <div class="flex w-full max-w-xs flex-col gap-10">
          <div class="flex flex-col items-center gap-3 text-center">
            <div class="relative">
              <div class="absolute inset-0 rounded-2xl bg-primary/40 blur-xl" />
              <div
                class="relative flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/60 text-primary-foreground shadow-lg"
              >
                <Wallet class="size-8" />
              </div>
            </div>
            <span
              class="bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-5xl font-black tracking-tight text-transparent"
            >
              FControl
            </span>
            <p class="text-sm text-muted-foreground">
              Controle suas finanças em um só lugar
            </p>
          </div>
          <div>
            <LoginForm
              :is-loading="isLoading"
              :error-message="errorMessage"
              @submit="handleLogin"
            />
          </div>
        </div>
      </div>
    </div>
    <div class="relative hidden bg-muted lg:block">
      <img
        src="../assets/images/background-auth.svg"
        alt="Image"
        class="absolute inset-0 h-full w-full object-cover dark:brightness-[0.8] dark:grayscale"
      />
    </div>
  </div>
</template>
