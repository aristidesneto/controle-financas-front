<script setup lang="ts">
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
</script>

<template>
  <div>
    <Card class="min-h-[50px] flex flex-col">
      <CardHeader v-if="$slots.title || $slots.description">
        <CardTitle
          v-if="$slots.title"
          class="font-medium flex flex-row items-center justify-between space-y-0"
        >
          <slot name="title"></slot>
        </CardTitle>
        <CardDescription v-if="$slots.description">
          <slot name="description"></slot>
        </CardDescription>
      </CardHeader>
      <CardContent v-if="$slots.content || $slots.contentDescription">
        <div v-if="$slots.content" class="text-2xl">
          <slot name="content"></slot>
        </div>
        <p
          v-if="$slots.contentDescription"
          class="text-xs text-muted-foreground"
        >
          <slot name="contentDescription"></slot>
        </p>
      </CardContent>
    </Card>
  </div>
</template>
