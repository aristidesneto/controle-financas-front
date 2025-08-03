<script setup lang="ts">
import { getColorByName } from "@/helpers/colors";
import { Bar } from "vue-chartjs";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const chartData = {
  labels: [
    "Jul/2024",
    "Ago/2024",
    "Set/2024",
    "Out/2024",
    "Nov/2024",
    "Dez/2024",
    "Jan/2025",
    "Fev/2025",
    "Mar/2025",
    "Abr/2025",
    "Mai/2025",
    "Jun/2025",
  ],
  datasets: [
    {
      label: "Receitas",
      data: [
        4500, 5200, 4800, 5800, 6000, 5500, 4500, 5200, 4800, 5800, 6000, 5500,
      ],
      borderColor: "rgb(34, 197, 94)",
      backgroundColor: getColorByName("green").background,
      // backgroundColor: "rgba(34, 197, 94, 0.8)",
      tension: 0.4,
    },
    {
      label: "Despesas",
      data: [
        3200, 3800, 3500, 4200, 4500, 4000, 3200, 3800, 3500, 4200, 4500, 4000,
      ],
      borderColor: "rgb(239, 68, 68)",
      backgroundColor: getColorByName("red").background,
      tension: 0.4,
    },
  ],
};

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "top" as const,
    },
  },
};
</script>

<template>
  <div class="col-span-2">
    <Card>
      <CardHeader>
        <CardTitle>Visão Receitas x Despesas</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="min-h-[350px]">
          <Bar :data="chartData" :options="chartOptions" />
        </div>
      </CardContent>
    </Card>
  </div>
</template>
