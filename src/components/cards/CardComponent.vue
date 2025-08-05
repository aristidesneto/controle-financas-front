<script setup lang="ts">
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";

const props = defineProps({
  title: {
    type: String,
    default: "",
  },
  icon: {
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
});
</script>

<template>
  <div>
    <Card class="min-h-[150px] flex flex-col">
      <CardHeader>
        <CardTitle
          class="font-medium flex flex-row items-center justify-between space-y-0"
        >
          {{ props.title }}
          <span v-if="props.icon">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              class="h-4 w-4 text-green-600"
            >
              <path
                d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"
              />
            </svg>
          </span>
        </CardTitle>
        <CardDescription>{{ props.description }}</CardDescription>
      </CardHeader>
      <CardContent>
        <div class="text-2xl font-bold">{{ props.content }}</div>
        <p class="text-xs text-muted-foreground">
          {{ props.contentDescription }}
        </p>
      </CardContent>
    </Card>
  </div>
</template>
