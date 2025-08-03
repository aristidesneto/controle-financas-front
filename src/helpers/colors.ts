/**
 * Paleta de cores para dashboards
 * Cada cor tem uma variação normal e uma versão com opacidade para backgrounds
 */
const opacity = 0.6;

function rgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const dashboardColors = {
  blue: {
    primary: "#2563eb",
    background: rgba("#2563eb", opacity),
    hover: rgba("#2563eb", 0.2),
  },
  green: {
    primary: "#22c55e",
    background: rgba("#22c55e", opacity),
    hover: rgba("#22c55e", 0.2),
  },
  red: {
    primary: "#ef4444",
    background: rgba("#ef4444", opacity),
    hover: rgba("#ef4444", 0.2),
  },
  yellow: {
    primary: "#eab308",
    background: rgba("#eab308", opacity),
    hover: rgba("#eab308", 0.2),
  },
  purple: {
    primary: "#a855f7",
    background: rgba("#a855f7", opacity),
    hover: rgba("#a855f7", 0.2),
  },
  orange: {
    primary: "#f97316",
    background: rgba("#f97316", opacity),
    hover: rgba("#f97316", 0.2),
  },
  teal: {
    primary: "#14b8a6",
    background: rgba("#14b8a6", opacity),
    hover: rgba("#14b8a6", 0.2),
  },
  cyan: {
    primary: "#06b6d4",
    background: rgba("#06b6d4", opacity),
    hover: rgba("#06b6d4", 0.2),
  },
  pink: {
    primary: "#ec4899",
    background: rgba("#ec4899", opacity),
    hover: rgba("#ec4899", 0.2),
  },
  indigo: {
    primary: "#6366f1",
    background: rgba("#6366f1", opacity),
    hover: rgba("#6366f1", 0.2),
  },
} as const;

export type ColorName = keyof typeof dashboardColors;

/**
 * Array com todas as cores disponíveis para fácil acesso
 */
export const colorArray = Object.entries(dashboardColors).map(
  ([name, value]) => ({
    name,
    ...value,
  })
);

/**
 * Retorna uma cor aleatória da paleta
 * @returns Um objeto contendo a cor primária e suas variações
 */
export const getRandomColor = () => {
  const index = Math.floor(Math.random() * colorArray.length);
  return colorArray[index];
};

/**
 * Retorna um array de cores aleatórias não repetidas
 * @param count - Quantidade de cores desejada
 * @returns Array de cores
 */
export const getRandomColors = (count: number) => {
  const colors = [...colorArray];
  const result = [];

  for (let i = 0; i < count && colors.length > 0; i++) {
    const index = Math.floor(Math.random() * colors.length);
    result.push(colors.splice(index, 1)[0]);
  }

  return result;
};

/**
 * Retorna uma cor específica da paleta pelo nome
 * @param name - Nome da cor desejada
 * @returns Um objeto contendo a cor primária e suas variações
 */
export const getColorByName = (name: ColorName) => {
  return {
    name,
    ...dashboardColors[name],
  };
};

/**
 * Gera uma sequência de cores para gráficos
 * @param count - Quantidade de cores desejada
 * @param options - Opções de configuração
 * @returns Array com as cores no formato desejado
 */
export const generateChartColors = (
  count: number,
  options: {
    opacity?: number;
    format?: "rgb" | "hex";
    type?: "primary" | "background" | "hover";
  } = {}
) => {
  const { opacity = 0.6, format = "rgb", type = "primary" } = options;

  const colors = getRandomColors(count);

  return colors.map((color) => {
    const hex = color[type];
    if (format === "hex") return hex;

    // Converte hex para RGB
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);

    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  });
};
