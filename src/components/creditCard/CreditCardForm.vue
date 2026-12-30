<script setup lang="ts">
import { useId, watch } from "vue";
import { useForm } from "vee-validate";
import * as yup from "yup";
import type { CreditCard, CreditCardFormData } from "@/types/creditCard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const props = defineProps<{
  isOpen: boolean;
  card?: Pick<CreditCard, "name" | "last_four" | "closing_day" | "due_day" | "limit_cents">;
  isSaving?: boolean;
  error?: string | null;
}>();

const emit = defineEmits<{
  close: [];
  save: [data: CreditCardFormData];
}>();

const id = useId();

// Trata os centavos como dígitos, evitando arredondamentos de ponto flutuante.
function parseLimit(value: string): number | null | undefined {
  const input = value.trim();
  if (!input) return null;
  if (!/^\d+(?:[,.]\d{1,2})?$/.test(input)) return undefined;

  const [reais = "", decimals = ""] = input.split(/[,.]/);
  const cents = Number(reais + decimals.padEnd(2, "0"));
  return Number.isSafeInteger(cents) ? cents : undefined;
}

function formatLimit(cents: number | null | undefined): string {
  if (cents == null) return "";
  const digits = String(cents).padStart(3, "0");
  return `${digits.slice(0, -2)},${digits.slice(-2)}`;
}

const daySchema = (label: string) =>
  yup.string().required(`${label} é obrigatório`).test(
    "valid-day",
    `${label} deve ser um dia inteiro entre 1 e 31`,
    (value) => !value || (/^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= 31),
  );

const { handleSubmit, errors, defineField, resetForm } = useForm({
  validationSchema: yup.object({
    name: yup.string().trim().required("Nome é obrigatório").test(
      "max-length",
      "Nome deve ter no máximo 60 caracteres",
      (value) => !value || Array.from(value).length <= 60,
    ),
    lastFour: yup.string().trim().defined().test(
      "valid-last-four",
      "Informe exatamente 4 dígitos ou deixe vazio",
      (value) => !value || /^\d{4}$/.test(value),
    ),
    closingDay: daySchema("Dia de fechamento"),
    dueDay: daySchema("Dia de vencimento"),
    limit: yup.string().defined().test(
      "valid-limit",
      "Informe um valor válido, com até duas casas decimais",
      (value) => parseLimit(value) !== undefined,
    ),
  }),
  initialValues: { name: "", lastFour: "", closingDay: "", dueDay: "", limit: "" },
});

const [name, nameAttrs] = defineField("name");
const [lastFour, lastFourAttrs] = defineField("lastFour");
const [closingDay, closingDayAttrs] = defineField("closingDay");
const [dueDay, dueDayAttrs] = defineField("dueDay");
const [limit, limitAttrs] = defineField("limit");

watch(
  [() => props.isOpen, () => props.card],
  ([isOpen, card]) => {
    if (!isOpen) return;
    resetForm({
      values: {
        name: card?.name ?? "",
        lastFour: card?.last_four ?? "",
        closingDay: card ? String(card.closing_day) : "",
        dueDay: card ? String(card.due_day) : "",
        limit: formatLimit(card?.limit_cents),
      },
    });
  },
  { immediate: true },
);

function requestClose() {
  if (!props.isSaving) emit("close");
}

function onOpenChange(open: boolean) {
  if (!open) requestClose();
}

function preventDismissWhileSaving(event: Event) {
  if (props.isSaving) event.preventDefault();
}

const onSubmit = handleSubmit((values) => {
  if (props.isSaving) return;
  const limitCents = parseLimit(values.limit);
  if (limitCents === undefined) return;

  emit("save", {
    name: values.name,
    last_four: values.lastFour || null,
    closing_day: Number(values.closingDay),
    due_day: Number(values.dueDay),
    limit_cents: limitCents,
  });
});
</script>

<template>
  <Dialog :open="isOpen" @update:open="onOpenChange">
    <DialogContent
      class="flex max-h-[92dvh] w-full max-w-none flex-col gap-0 overflow-hidden rounded-t-xl rounded-b-none p-0 top-auto bottom-0 left-0 translate-x-0 translate-y-0 sm:top-[50%] sm:bottom-auto sm:left-[50%] sm:max-h-[90dvh] sm:max-w-[480px] sm:translate-x-[-50%] sm:translate-y-[-50%] sm:rounded-lg"
      @escape-key-down="preventDismissWhileSaving"
      @pointer-down-outside="preventDismissWhileSaving"
    >
      <DialogHeader class="border-b px-6 py-4 pr-12">
        <DialogTitle>{{ card ? "Editar cartão" : "Novo cartão" }}</DialogTitle>
        <DialogDescription>Informe os dados do cartão de crédito.</DialogDescription>
      </DialogHeader>

      <form class="flex min-h-0 flex-1 flex-col" novalidate @submit="onSubmit">
        <fieldset :disabled="isSaving" class="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto px-6 py-5">
          <div class="grid gap-2">
            <Label :for="`${id}-name`">Nome</Label>
            <Input
              :id="`${id}-name`"
              v-model="name"
              v-bind="nameAttrs"
              class="h-11"
              placeholder="Nome do cartão"
              :aria-invalid="!!errors.name"
              :aria-describedby="errors.name ? `${id}-name-error` : undefined"
            />
            <p v-if="errors.name" :id="`${id}-name-error`" class="text-sm text-destructive">{{ errors.name }}</p>
          </div>

          <div class="grid gap-2">
            <Label :for="`${id}-last-four`">Últimos 4 dígitos (opcional)</Label>
            <Input
              :id="`${id}-last-four`"
              v-model="lastFour"
              v-bind="lastFourAttrs"
              class="h-11"
              inputmode="numeric"
              maxlength="4"
              placeholder="0000"
              :aria-invalid="!!errors.lastFour"
            />
            <p v-if="errors.lastFour" :id="`${id}-last-four-error`" class="text-sm text-destructive">{{ errors.lastFour }}</p>
            <p v-else :id="`${id}-last-four-hint`" class="text-sm text-muted-foreground">
              Usado para diferenciar cartões com o mesmo nome.
            </p>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div class="grid gap-2">
              <Label :for="`${id}-closing-day`">Dia de fechamento</Label>
              <Input
                :id="`${id}-closing-day`"
                v-model="closingDay"
                v-bind="closingDayAttrs"
                class="h-11"
                inputmode="numeric"
                placeholder="1 a 31"
                :aria-invalid="!!errors.closingDay"
                :aria-describedby="errors.closingDay ? `${id}-closing-day-error` : undefined"
              />
              <p v-if="errors.closingDay" :id="`${id}-closing-day-error`" class="text-sm text-destructive">{{ errors.closingDay }}</p>
            </div>
            <div class="grid gap-2">
              <Label :for="`${id}-due-day`">Dia de vencimento</Label>
              <Input
                :id="`${id}-due-day`"
                v-model="dueDay"
                v-bind="dueDayAttrs"
                class="h-11"
                inputmode="numeric"
                placeholder="1 a 31"
                :aria-invalid="!!errors.dueDay"
                :aria-describedby="errors.dueDay ? `${id}-due-day-error` : undefined"
              />
              <p v-if="errors.dueDay" :id="`${id}-due-day-error`" class="text-sm text-destructive">{{ errors.dueDay }}</p>
            </div>
          </div>

          <div class="grid gap-2">
            <Label :for="`${id}-limit`">Limite em reais (opcional)</Label>
            <Input
              :id="`${id}-limit`"
              v-model="limit"
              v-bind="limitAttrs"
              class="h-11"
              inputmode="decimal"
              placeholder="Ex.: 1500,50"
              :aria-invalid="!!errors.limit"
              :aria-describedby="errors.limit ? `${id}-limit-error` : `${id}-limit-hint`"
            />
            <p v-if="errors.limit" :id="`${id}-limit-error`" class="text-sm text-destructive">{{ errors.limit }}</p>
            <p v-else :id="`${id}-limit-hint`" class="text-sm text-muted-foreground">
              Digite o valor sem separador de milhar ou deixe vazio para não informar.
            </p>
          </div>

          <p v-if="error" role="alert" class="text-sm text-destructive">{{ error }}</p>
        </fieldset>

        <DialogFooter class="border-t px-6 py-4">
          <Button type="button" variant="secondary" class="h-11 w-full sm:w-auto" :disabled="isSaving" @click="requestClose">
            Cancelar
          </Button>
          <Button type="submit" class="h-11 w-full sm:w-auto" :disabled="isSaving">
            {{ isSaving ? "Salvando..." : card ? "Salvar" : "Adicionar" }}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
