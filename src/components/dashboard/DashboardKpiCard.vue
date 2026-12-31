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

const paletteIconClass = {
  blue: "bg-blue-500 text-white",
  emerald: "bg-emerald-500 text-white",
  rose: "bg-rose-500 text-white",
  amber: "bg-amber-500 text-white",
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
  <Card>
    <CardContent class="space-y-4 p-5">
      <div class="flex items-center justify-between gap-3">
        <p class="text-sm font-medium text-muted-foreground">{{ props.title }}</p>
        <span
          class="flex size-9 shrink-0 items-center justify-center rounded-xl shadow-sm"
          :class="paletteIconClass[props.palette]"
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
