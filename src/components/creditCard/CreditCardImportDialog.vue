<script setup lang="ts">
import { computed, ref, useId, watch } from "vue";
import { useForm } from "vee-validate";
import * as yup from "yup";
import type { Category } from "@/types/category";
import type { CreditCardImportInput, CreditCardImportResult, CreditCardSummary } from "@/types/creditCard";
import { formatCents, formatDate } from "@/helpers/money";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const props = defineProps<{
  isOpen: boolean;
  cards: CreditCardSummary[];
  initialMonth: string;
  categories: Category[];
  categoriesLoading: boolean;
  categoriesError: string | null;
  result: CreditCardImportResult | null;
  error: string | null;
  isSubmitting: boolean;
}>();

const emit = defineEmits<{
  close: [];
  preview: [input: CreditCardImportInput];
  confirm: [];
  change: [];
  retryCategories: [];
}>();

const id = useId();
const fileInput = ref<HTMLInputElement | null>(null);
const expenseCategories = computed(() => props.categories.filter((category) => category.type === "expense"));
const categoriesUnavailable = computed(() => props.categoriesLoading || !!props.categoriesError || expenseCategories.value.length === 0);
const previewValid = ref(false);
const awaitingPreview = ref(false);
const submission = ref<"preview" | "confirm" | null>(null);
const previewPage = ref(1);
const previewPageSize = 5;
let revision = 0;

const { handleSubmit, errors, defineField, setFieldValue, resetForm, submitCount } = useForm({
  validationSchema: yup.object({
    cardId: yup.string().required("Selecione um cartão").test(
      "existing-card", "Selecione um cartão válido", (value) => !value || props.cards.some((card) => card.credit_card_id === value),
    ),
    invoiceMonth: yup.string().required("Informe o mês da fatura").matches(/^\d{4}-(0[1-9]|1[0-2])$/, "Informe um mês válido"),
    categoryId: yup.string().required("Selecione uma categoria de despesa").test(
      "expense-category", "Selecione uma categoria de despesa válida", (value) => !value || expenseCategories.value.some((category) => category.id === value),
    ),
    file: yup.mixed<File>().nullable().required("Selecione um arquivo CSV")
      .test("csv", "Selecione um arquivo com extensão .csv", (file) => !file || /\.csv$/i.test(file.name))
      .test("size", "O arquivo deve ter menos de 1 MiB", (file) => !file || file.size < 1024 * 1024),
  }),
  initialValues: { cardId: "", invoiceMonth: "", categoryId: "", file: null as File | null },
});

const [cardId, cardAttrs] = defineField("cardId");
const [invoiceMonth, monthAttrs] = defineField("invoiceMonth");
const [categoryId, categoryAttrs] = defineField("categoryId");

watch(() => props.isOpen, (isOpen) => {
  revision++;
  previewValid.value = false;
  awaitingPreview.value = false;
  submission.value = null;
  previewPage.value = 1;
  if (!isOpen) return;
  resetForm({ values: { cardId: "", invoiceMonth: props.initialMonth, categoryId: "", file: null } });
  if (fileInput.value) fileInput.value.value = "";
}, { immediate: true });

watch(() => props.result, (result) => {
  if (!result) {
    previewValid.value = false;
  } else if (props.isOpen && awaitingPreview.value && result.dry_run) {
    previewPage.value = 1;
    previewValid.value = true;
    awaitingPreview.value = false;
  }
}, { flush: "sync" });

const previewRows = computed(() => {
  if (!previewValid.value || !props.result?.dry_run) return [];
  const { lines, transactions } = props.result;
  return Array.from({ length: Math.max(lines.length, transactions.length) }, (_, index) => {
    const line = lines[index];
    const transaction = transactions[index];
    return {
      key: line ? `line-${line.line}` : `unmatched-${index}`,
      line,
      transaction,
      installment: transaction?.installments.find((item) => item.invoice_month === invoiceMonth.value),
    };
  });
});
const linesMisaligned = computed(() => !!props.result?.dry_run && props.result.lines.length !== props.result.transactions.length);
const statusCounts = computed(() => {
  const counts = { new: 0, existing: 0, review: 0 };
  for (const line of props.result?.lines ?? []) counts[line.status]++;
  return counts;
});
const hasConflicts = computed(() => !!props.result?.has_conflicts || statusCounts.value.review > 0);
const missingInstallment = computed(() => previewRows.value.some((row) => !row.installment));
const invoiceTotal = computed(() => previewRows.value.reduce((total, row) => total + (row.installment?.amount_cents ?? 0), 0));
const previewPages = computed(() => Math.max(1, Math.ceil(previewRows.value.length / previewPageSize)));
const visiblePreviewRows = computed(() => {
  const start = (previewPage.value - 1) * previewPageSize;
  return previewRows.value.slice(start, start + previewPageSize);
});
const selectedCard = computed(() => props.cards.find((card) => card.credit_card_id === cardId.value));
const selectedCategory = computed(() => expenseCategories.value.find((category) => category.id === categoryId.value));

function fieldChanged() {
  revision++;
  previewValid.value = false;
  awaitingPreview.value = false;
  previewPage.value = 1;
  emit("change");
}

function editData() {
  if (hasConflicts.value) {
    setFieldValue("file", null);
    if (fileInput.value) fileInput.value.value = "";
  }
  fieldChanged();
}

function onFileChange(event: Event) {
  const target = event.target;
  if (!(target instanceof HTMLInputElement)) return;
  setFieldValue("file", target.files?.[0] ?? null);
  fieldChanged();
}

function requestClose() {
  if (!props.isSubmitting) emit("close");
}

function onOpenChange(open: boolean) {
  if (!open) requestClose();
}

function preventDismissWhileSubmitting(event: Event) {
  if (props.isSubmitting) event.preventDefault();
}

function onSubmit(event: Event) {
  const submittedRevision = revision;
  return handleSubmit((values) => {
    if (props.isSubmitting || categoriesUnavailable.value || revision !== submittedRevision || !values.file) return;
    previewValid.value = false;
    awaitingPreview.value = true;
    submission.value = "preview";
    emit("preview", {
      cardId: values.cardId,
      invoiceMonth: values.invoiceMonth,
      categoryId: values.categoryId,
      file: values.file,
    });
  })(event);
}

function confirmImport() {
  if (props.isSubmitting || !previewValid.value || !props.result?.dry_run || missingInstallment.value || linesMisaligned.value || hasConflicts.value) return;
  submission.value = "confirm";
  emit("confirm");
}
</script>

<template>
  <Dialog :open="isOpen" @update:open="onOpenChange">
    <DialogContent
      class="flex max-h-[90dvh] min-h-0 w-[calc(100%-2rem)] max-w-[720px] flex-col gap-0 overflow-hidden p-0 sm:max-w-[720px]"
      :class="[isSubmitting ? '[&>button]:hidden' : '', previewValid ? 'h-[min(90dvh,800px)]' : '']"
      @escape-key-down="preventDismissWhileSubmitting"
      @pointer-down-outside="preventDismissWhileSubmitting"
    >
      <DialogHeader class="shrink-0 border-b px-6 py-4 pr-12">
        <DialogTitle>Importar fatura do cartão</DialogTitle>
        <DialogDescription>Selecione os dados e confira a prévia antes de importar.</DialogDescription>
      </DialogHeader>

      <form class="flex min-h-0 flex-1 flex-col" novalidate @submit="onSubmit">
        <div class="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <fieldset v-show="!previewValid" :disabled="isSubmitting" class="grid gap-4">
            <div class="grid gap-2">
              <Label :for="`${id}-card`">Cartão</Label>
              <select :id="`${id}-card`" v-model="cardId" v-bind="cardAttrs" class="border-input bg-background h-11 w-full rounded-md border px-3 text-sm disabled:opacity-50" :aria-invalid="!!errors.cardId" :aria-describedby="errors.cardId ? `${id}-card-error` : undefined" @change="fieldChanged">
                <option value="">Selecione um cartão</option>
                <option v-for="card in cards" :key="card.credit_card_id" :value="card.credit_card_id">{{ card.name }}</option>
              </select>
              <p v-if="errors.cardId" :id="`${id}-card-error`" class="text-sm text-destructive">{{ errors.cardId }}</p>
            </div>

            <div class="grid gap-2">
              <Label :for="`${id}-month`">Mês da fatura</Label>
              <input :id="`${id}-month`" v-model="invoiceMonth" v-bind="monthAttrs" type="month" class="border-input bg-background h-11 w-full rounded-md border px-3 text-sm disabled:opacity-50" :aria-invalid="!!errors.invoiceMonth" :aria-describedby="errors.invoiceMonth ? `${id}-month-error` : undefined" @input="fieldChanged" />
              <p v-if="errors.invoiceMonth" :id="`${id}-month-error`" class="text-sm text-destructive">{{ errors.invoiceMonth }}</p>
            </div>

            <div class="grid gap-2">
              <Label :for="`${id}-category`">Categoria de despesa</Label>
              <select :id="`${id}-category`" v-model="categoryId" v-bind="categoryAttrs" :disabled="categoriesUnavailable" class="border-input bg-background h-11 w-full rounded-md border px-3 text-sm disabled:opacity-50" :aria-invalid="!!errors.categoryId" :aria-describedby="errors.categoryId ? `${id}-category-error` : undefined" @change="fieldChanged">
                <option value="">Selecione uma categoria</option>
                <option v-for="category in expenseCategories" :key="category.id" :value="category.id">{{ category.name }}</option>
              </select>
              <p v-if="errors.categoryId" :id="`${id}-category-error`" class="text-sm text-destructive">{{ errors.categoryId }}</p>
              <p v-if="categoriesLoading" role="status" class="text-sm text-muted-foreground">Carregando categorias...</p>
              <div v-else-if="categoriesError" class="space-y-2">
                <p role="alert" class="text-sm text-destructive">{{ categoriesError }}</p>
                <Button type="button" variant="outline" @click="emit('retryCategories')">Tentar novamente</Button>
              </div>
              <p v-else-if="!expenseCategories.length" class="text-sm text-muted-foreground">Nenhuma categoria de despesa disponível. Cadastre uma categoria para importar.</p>
            </div>

            <div class="grid gap-2">
              <Label :for="`${id}-file`">Arquivo CSV</Label>
              <input :id="`${id}-file`" ref="fileInput" type="file" accept=".csv,text/csv" class="border-input w-full rounded-md border px-3 py-2 text-sm file:mr-3 file:border-0 file:bg-transparent file:font-medium disabled:opacity-50" :aria-invalid="submitCount > 0 && !!errors.file" :aria-describedby="submitCount > 0 && errors.file ? `${id}-file-hint ${id}-file-error` : `${id}-file-hint`" @change="onFileChange" />
              <p :id="`${id}-file-hint`" class="text-sm text-muted-foreground">O corpo da requisição tem limite de 1 MiB, incluindo o arquivo e os demais campos. Arquivos próximos desse limite podem ser recusados.</p>
              <p v-if="submitCount > 0 && errors.file" :id="`${id}-file-error`" class="text-sm text-destructive">{{ errors.file }}</p>
            </div>
          </fieldset>

          <p class="rounded-md border p-3 text-sm">Para compras novas, todas as parcelas, inclusive anteriores e futuras, são criadas em aberto. Importar não registra pagamentos.</p>
          <details class="rounded-md border p-3 text-sm">
            <summary class="cursor-pointer font-medium">Como preparar o CSV</summary>
            <div class="mt-3 space-y-3">
              <p>Use UTF-8 sem BOM, ponto e vírgula como separador e de 1 a 500 linhas de dados. As sete primeiras colunas do cabeçalho são obrigatórias e devem estar na ordem do exemplo. As opcionais <code>purchase_id</code>, <code>transaction_id</code> e <code>action</code> só podem ser acrescentadas consecutivamente, nessa ordem. Cada linha deve ter o mesmo número de campos do cabeçalho; deixe vazias as opcionais não utilizadas.</p>
              <p>Use data no formato AAAA-MM-DD e valores em reais com vírgula decimal, sem sinal ou separador de milhar. Informe parcela e total de parcelas (1 e 1 para compra à vista). O valor total da compra é obrigatório para parceladas. A referência, se preenchida, deve ser o mês da fatura selecionada (AAAA-MM); ela não é um ID de compra.</p>
              <p>Use um <code>purchase_id</code> estável para cada compra e o mesmo ID nas faturas da mesma compra parcelada. A categoria selecionada aplica-se apenas às compras novas; as existentes preservam categoria e pagamentos.</p>
              <p>Exemplo fictício para a fatura 2026-12 (selecione e copie):</p>
              <textarea readonly rows="3" aria-label="Exemplo de CSV para copiar" class="border-input bg-background w-full resize-y rounded-md border p-2 font-mono text-xs" spellcheck="false">purchase_date;description;installment;total_installments;amount;purchase_total_amount;purchase_reference;purchase_id;transaction_id;action
2026-11-03;Compra exemplo;2;3;10,00;30,00;2026-12;compra-exemplo-1;;
2026-12-05;Compra à vista;1;1;25,50;25,50;2026-12;compra-exemplo-2;;</textarea>
              <p>Se uma linha precisar de revisão, escolha uma candidata usando seu UUID em <code>transaction_id</code>, ou use <code>action=new</code> para uma compra realmente distinta. Não combine <code>action=new</code> com <code>transaction_id</code> nem com um <code>purchase_id</code> já vinculado. Um novo <code>purchase_id</code> sozinho não escolhe uma candidata existente. Reenviar <code>action=new</code> sem uma identidade vinculada pode criar outra compra.</p>
              <p>Exemplos de resolução (substitua o UUID pela candidata mostrada na prévia):</p>
              <textarea readonly rows="3" aria-label="Exemplo de resolução de conflitos" class="border-input bg-background w-full resize-y rounded-md border p-2 font-mono text-xs" spellcheck="false">purchase_date;description;installment;total_installments;amount;purchase_total_amount;purchase_reference;purchase_id;transaction_id;action
2026-11-03;Compra exemplo;2;3;10,00;30,00;2026-12;;0195f3a2-7c1e-7b00-8000-00000000c001;
2026-12-05;Compra distinta;1;1;25,50;;2026-12;;;new</textarea>
              <p>Após editar o CSV, selecione novamente o arquivo e gere outra prévia. Use os UUIDs de candidatas, pois identificadores de compras propostas podem ser temporários.</p>
            </div>
          </details>
          <p v-if="error" role="alert" class="whitespace-pre-line text-sm text-destructive">{{ error }}</p>
          <p v-if="isSubmitting" role="status" class="text-sm text-muted-foreground">{{ submission === 'confirm' ? 'Importando fatura...' : 'Preparando prévia...' }}</p>

          <section v-if="previewValid && result?.dry_run" class="space-y-3" aria-live="polite">
            <h3 class="font-medium">Prévia: {{ result.lines.length }} linha(s) do CSV</h3>
            <p class="text-sm text-muted-foreground">{{ selectedCard?.name }} · {{ invoiceMonth }} · {{ selectedCategory?.name }}</p>
            <p class="text-sm">Novas: {{ statusCounts.new }} · Existentes: {{ statusCounts.existing }} · Revisar: {{ statusCounts.review }}</p>
            <p v-if="hasConflicts" role="alert" class="rounded-md border border-destructive p-3 text-sm text-destructive">Há problemas que impedem a importação. Consulte as linhas a revisar em todas as páginas, altere o CSV conforme as mensagens, selecione novamente o arquivo em “Alterar dados” e gere outra prévia.</p>
            <p v-if="linesMisaligned" role="alert" class="text-sm text-destructive">A prévia retornou quantidades diferentes de linhas e lançamentos. Não é possível confirmar; gere outra prévia.</p>
            <ul aria-label="Parcelas da fatura selecionada" class="divide-y rounded-md border text-sm">
              <li v-for="row in visiblePreviewRows" :key="row.key" class="space-y-2 p-3">
                <div class="flex flex-wrap items-start justify-between gap-2">
                  <div class="min-w-0 break-words">
                    <span class="text-muted-foreground">Linha {{ row.line?.line ?? 'não informada' }} · </span>
                    <span class="font-medium">{{ row.transaction?.description ?? 'Descrição não informada' }}</span>
                  </div>
                  <span class="font-medium">{{ row.line ? ({ new: 'Nova', existing: 'Existente', review: 'Revisar' }[row.line.status]) : 'Não informado' }}</span>
                </div>
                <div class="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
                  <span>Data: {{ row.transaction ? formatDate(row.transaction.transaction_date) : '—' }}</span>
                  <span>Parcela: {{ row.installment && row.transaction ? `${row.installment.number}/${row.transaction.installment_count ?? row.transaction.installments.length}` : 'Não encontrada' }}</span>
                  <span>Valor: {{ row.installment ? formatCents(row.installment.amount_cents) : '—' }}</span>
                </div>
                <p v-if="row.line?.message" class="whitespace-pre-line">{{ row.line.message }}</p>
                <p v-if="row.line?.status === 'existing' && row.line.transaction_id" class="break-all text-muted-foreground">Compra vinculada: <span class="select-all font-mono text-xs">{{ row.line.transaction_id }}</span></p>
                <div v-if="row.line?.status === 'review'" class="space-y-2 rounded-md bg-muted/50 p-3">
                  <p class="font-medium">Como resolver</p>
                  <template v-if="row.line.candidates.length">
                    <p>Esta linha pode ser uma compra já importada. Para vincular, copie o UUID abaixo para a coluna <code>transaction_id</code> do CSV. Se for outra compra, use <code>action=new</code>.</p>
                    <ul class="space-y-2">
                      <li v-for="candidate in row.line.candidates" :key="candidate" class="space-y-1">
                        <span class="text-xs text-muted-foreground">Candidata</span>
                        <input :value="candidate" :aria-label="`UUID da candidata ${candidate}`" readonly class="border-input bg-background w-full rounded border p-1 font-mono text-xs select-all" />
                      </li>
                    </ul>
                  </template>
                  <p v-else>Nenhuma compra existente corresponde a esta linha. Corrija a linha conforme o motivo acima e gere outra prévia.</p>
                </div>
              </li>
            </ul>
            <div class="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span>Página {{ previewPage }} de {{ previewPages }}</span>
              <div class="flex gap-2">
                <Button type="button" variant="outline" size="sm" :disabled="previewPage <= 1 || isSubmitting" @click="previewPage--">Anterior</Button>
                <Button type="button" variant="outline" size="sm" :disabled="previewPage >= previewPages || isSubmitting" @click="previewPage++">Próxima</Button>
              </div>
            </div>
            <p v-if="missingInstallment" role="alert" class="text-sm text-destructive">Não foi encontrada uma parcela para a fatura em todos os lançamentos. Não é possível confirmar esta prévia.</p>
            <p v-else class="text-right font-medium">Total das parcelas da fatura: {{ formatCents(invoiceTotal) }}</p>
          </section>
        </div>

        <DialogFooter class="shrink-0 border-t px-6 py-4">
          <Button type="button" variant="secondary" class="h-11 w-full sm:w-auto" :disabled="isSubmitting" @click="requestClose">Cancelar</Button>
          <Button v-if="previewValid" type="button" variant="outline" class="h-11 w-full sm:w-auto" :disabled="isSubmitting" @click="editData">Alterar dados</Button>
          <Button v-else type="submit" variant="outline" class="h-11 w-full sm:w-auto" :disabled="isSubmitting || categoriesUnavailable">{{ isSubmitting && submission === 'preview' ? 'Preparando prévia...' : 'Gerar prévia' }}</Button>
          <Button type="button" class="h-11 w-full sm:w-auto" :disabled="isSubmitting || !previewValid || !result?.dry_run || missingInstallment || linesMisaligned || hasConflicts" @click="confirmImport">{{ isSubmitting && submission === 'confirm' ? 'Importando...' : 'Confirmar importação' }}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
