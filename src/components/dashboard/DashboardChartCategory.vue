<script setup lang="ts">
import { generateChartColors } from "@/helpers/colors";
import { Pie } from "vue-chartjs";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { formatCurrency } from "@/helpers/money";

ChartJS.register(
  CategoryScale,
  LinearScale,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const categories = [
  {
    name: "Habitação",
    value: 40,
  },
  {
    name: "Alimentação",
    value: 20,
  },
  {
    name: "Transporte",
    value: 80,
  },
  {
    name: "Educação",
    value: 10,
  },
  {
    name: "Outros",
    value: 55,
  },
];

// Gerar 5 cores aleatórias para um gráfico
const chartColors = generateChartColors(categories.length);

const chartData = {
  labels: categories.map((category) => category.name),
  datasets: [
    {
      backgroundColor: categories.map(
        (_, i) => chartColors[i % chartColors.length]
      ),
      data: categories.map((category) => category.value),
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
  <div class="">
    <Card>
      <CardHeader>
        <CardTitle>Visão Despesas por Categorias</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="min-h-[350px]">
          <Pie :data="chartData" :options="chartOptions" />
        </div>
      </CardContent>
    </Card>
  </div>
</template>
