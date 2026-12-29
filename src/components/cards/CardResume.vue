<script setup lang="ts">
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Skeleton } from "../ui/skeleton";

const props = defineProps({
  title: {
    type: String,
    default: "",
  },
  description: {
    type: String,
    default: "",
  },
  content: {
    type: String,
    default: "",
  },
  contentDescription: {
    type: String,
    default: "",
  },
  contentClass: {
    type: String,
    default: "",
  },
  loading: {
    type: Boolean,
    default: false,
  },
});
</script>

<template>
  <div>
    <Card class="min-h-[50px] flex flex-col">
      <CardHeader>
        <CardTitle
          class="font-medium flex flex-row items-center justify-between space-y-0"
        >
          {{ props.title }}
        </CardTitle>
        <CardDescription>
          {{ props.description }}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div v-if="props.loading" class="space-y-2">
          <Skeleton class="h-8 w-32" />
          <Skeleton class="h-3 w-40" />
        </div>
        <template v-else>
          <div class="text-2xl font-medium" :class="props.contentClass">
            {{ props.content }}
          </div>
          <p class="text-xs text-muted-foreground">
            {{ props.contentDescription }}
          </p>
        </template>
      </CardContent>
    </Card>
  </div>
</template>
