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
 * Calcula o saldo (receita - despesa)
 * @param revenue - Receita total
 * @param expenses - Despesas totais
 * @returns number - Saldo calculado
 */
export const calculateBalance = (revenue: number, expenses: number): number => {
  return revenue - expenses;
};
