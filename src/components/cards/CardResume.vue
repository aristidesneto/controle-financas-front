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
        <div class="text-2xl font-medium">
          {{ props.content }}
        </div>
        <p class="text-xs text-muted-foreground">
          {{ props.contentDescription }}
        </p>
      </CardContent>
    </Card>
  </div>
</template>
