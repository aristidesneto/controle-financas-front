<script setup lang="ts">
import { computed, type Component } from "vue";
import { Minus, TrendingDown, TrendingUp } from "lucide-vue-next";
import { Card, CardContent } from "../ui/card";
import { Skeleton } from "../ui/skeleton";

const props = defineProps<{
  title: string;
  value: string;
  icon: Component;
  palette: "blue" | "emerald" | "rose" | "amber";
  loading: boolean;
  /** Variação em relação ao mês anterior; `tone` define a cor (ex.: despesa subir é negativo). */
  change?: {
    text: string;
    tone: "positive" | "negative" | "neutral";
  };
  note?: string;
}>();

const paletteClasses = {
  blue: {
    card: "border-blue-200/70 bg-gradient-to-br from-blue-50 to-white dark:border-blue-900/60 dark:from-blue-950/40 dark:to-transparent",
    icon: "bg-blue-500 text-white",
  },
  emerald: {
    card: "border-emerald-200/70 bg-gradient-to-br from-emerald-50 to-white dark:border-emerald-900/60 dark:from-emerald-950/40 dark:to-transparent",
    icon: "bg-emerald-500 text-white",
  },
  rose: {
    card: "border-rose-200/70 bg-gradient-to-br from-rose-50 to-white dark:border-rose-900/60 dark:from-rose-950/40 dark:to-transparent",
    icon: "bg-rose-500 text-white",
  },
  amber: {
    card: "border-amber-200/70 bg-gradient-to-br from-amber-50 to-white dark:border-amber-900/60 dark:from-amber-950/40 dark:to-transparent",
    icon: "bg-amber-500 text-white",
  },
} as const;

const toneClass = {
  positive: "text-emerald-700 dark:text-emerald-400",
  negative: "text-rose-700 dark:text-rose-400",
  neutral: "text-muted-foreground",
};

const toneIcon = computed(() => {
  if (!props.change) return null;
  if (props.change.tone === "positive") return TrendingUp;
  if (props.change.tone === "negative") return TrendingDown;
  return Minus;
});
</script>

<template>
  <Card :class="paletteClasses[props.palette].card">
    <CardContent class="space-y-4 p-5">
      <div class="flex items-center justify-between gap-3">
        <p class="text-sm font-medium text-muted-foreground">{{ props.title }}</p>
        <span
          class="flex size-9 shrink-0 items-center justify-center rounded-xl shadow-sm"
          :class="paletteClasses[props.palette].icon"
        >
          <component :is="props.icon" class="size-4" />
        </span>
      </div>
      <div v-if="props.loading" class="space-y-2">
        <Skeleton class="h-9 w-36" />
        <Skeleton class="h-3 w-28" />
      </div>
      <template v-else>
        <p class="text-3xl font-bold tracking-tight tabular-nums">
          {{ props.value }}
        </p>
        <p
          v-if="props.change && toneIcon"
          class="flex items-center gap-1 text-xs font-medium"
          :class="toneClass[props.change.tone]"
        >
          <component :is="toneIcon" class="size-3.5" />
          {{ props.change.text }}
        </p>
        <p v-else-if="props.note" class="text-xs text-muted-foreground">
          {{ props.note }}
        </p>
      </template>
    </CardContent>
  </Card>
</template>
