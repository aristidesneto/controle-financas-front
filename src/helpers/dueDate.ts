/** Dias corridos de `todayIso` até `dueIso` (ambas em YYYY-MM-DD). Negativo se já venceu. */
export const daysUntil = (dueIso: string, todayIso: string): number => {
  const MS_PER_DAY = 86_400_000;
  const toUtcDay = (iso: string): number => {
    const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
    return Date.UTC(year, month - 1, day) / MS_PER_DAY;
  };
  return toUtcDay(dueIso) - toUtcDay(todayIso);
};

/** Rótulo relativo ao vencimento: "Hoje", "Amanhã", "Em 5 dias" ou "Vencida". */
export const dueLabel = (days: number): string => {
  if (days < 0) return "Vencida";
  if (days === 0) return "Hoje";
  if (days === 1) return "Amanhã";
  return `Em ${days} dias`;
};
