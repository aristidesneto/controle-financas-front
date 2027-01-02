<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { useForm } from "vee-validate";
import * as yup from "yup";
import { cn } from "@/lib/utils";
import type { LoginCredentials } from "@/types/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const props = defineProps<{
  class?: HTMLAttributes["class"];
  isLoading?: boolean;
  errorMessage?: string | null;
}>();

const emit = defineEmits<{
  submit: [credentials: LoginCredentials];
}>();

const { handleSubmit, errors, defineField } = useForm({
  validationSchema: yup.object({
    email: yup
      .string()
      .email("E-mail inválido")
      .required("E-mail é obrigatório"),
    password: yup.string().required("Senha é obrigatória"),
  }),
});

const [email, emailAttrs] = defineField("email");
const [password, passwordAttrs] = defineField("password");

const onSubmit = handleSubmit((values) => {
  emit("submit", { email: values.email, password: values.password });
});
</script>

<template>
  <form
    :class="cn('flex flex-col gap-6', props.class)"
    novalidate
    @submit="onSubmit"
  >
    <div class="flex flex-col items-center gap-2 text-center">
      <h1 class="text-2xl font-bold">Entre na sua conta</h1>
      <p class="text-muted-foreground text-sm text-balance">
        Informe seu e-mail e senha para continuar
      </p>
    </div>
    <div class="grid gap-6">
      <div class="grid gap-3">
        <Label for="email">E-mail</Label>
        <Input
          id="email"
          v-bind="emailAttrs"
          v-model="email"
          type="email"
          placeholder="Informe seu e-mail"
          autocomplete="email"
        />
        <p v-if="errors.email" class="text-sm text-red-500">
          {{ errors.email }}
        </p>
      </div>
      <div class="grid gap-3">
        <Label for="password">Senha</Label>
        <Input
          id="password"
          v-bind="passwordAttrs"
          v-model="password"
          type="password"
          placeholder="Informe sua senha"
          autocomplete="current-password"
        />
        <p v-if="errors.password" class="text-sm text-red-500">
          {{ errors.password }}
        </p>
      </div>
      <p v-if="errorMessage" role="alert" class="text-sm text-red-500 text-center">
        {{ errorMessage }}
      </p>
      <Button type="submit" class="w-full" :disabled="isLoading">
        {{ isLoading ? "Entrando..." : "Entrar" }}
      </Button>
    </div>
  </form>
</template>
