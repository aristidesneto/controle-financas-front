/**
 * Formata um número para o formato de moeda brasileira (BRL)
 * @param value - Valor numérico a ser formatado
 * @returns string - Valor formatado em BRL
 */
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
};

/**
 * Formata um valor em centavos (inteiro, como no contrato da API) em BRL
 * @param cents - Valor em centavos
 * @returns string - Valor formatado em BRL
 */
export const formatCents = (cents: number): string => {
  return formatCurrency(cents / 100);
};

/**
 * Calcula a variação percentual entre dois valores
 * @param currentValue - Valor atual
 * @param previousValue - Valor anterior
 * @returns string - Variação percentual formatada com sinal
 */
export const calculatePercentageChange = (
  currentValue: number,
  previousValue: number
): string => {
  if (previousValue === 0) return "0%";
  const change = ((currentValue - previousValue) / previousValue) * 100;
  const sign = change >= 0 ? "+" : "";
  return `${sign}${change.toFixed(1)}%`;
};

/**
 * Calcula a taxa de economia (quanto sobrou em relação à receita)
 * @param revenue - Receita total
 * @param expenses - Despesas totais
 * @returns string - Taxa de economia formatada com uma casa decimal
 */
export const calculateSavingsRate = (
  revenue: number,
  expenses: number
): string => {
  if (revenue === 0) return "0%";
  return `${(((revenue - expenses) / revenue) * 100).toFixed(1)}%`;
};

/**
 * Formata uma data para o padrão brasileiro
 * @param dateString - String de data (YYYY-MM-DD)
 * @returns string - Data formatada (DD/MM/YYYY)
 */
export const formatDate = (dateString: string): string => {
  const [year, month, day] = dateString.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
};

/**
 * Classe de cor do saldo: verde quando positivo, vermelho quando negativo, neutro quando zero.
 * @param cents - Saldo em centavos
 * @returns string - Classe Tailwind de cor do texto
 */
export const balanceColorClass = (cents: number): string => {
  if (cents > 0) return "text-green-600";
  if (cents < 0) return "text-red-600";
  return "text-foreground";
};

/**
 * Variação percentual entre dois valores.
 * @returns number | null - `null` quando o valor anterior é zero (sem base de comparação)
 */
export const percentChange = (
  current: number,
  previous: number
): number | null =>
  previous === 0 ? null : ((current - previous) / previous) * 100;

/** Ex.: 12.34 -> "+12,3%". */
export const formatSignedPercent = (value: number): string =>
  `${new Intl.NumberFormat("pt-BR", {
    signDisplay: "exceptZero",
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value)}%`;
