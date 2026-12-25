export interface YearMonth {
  year: number;
  /** De 1 (janeiro) a 12 (dezembro). */
  month: number;
}

export const yearMonthOf = (date: Date): YearMonth => ({
  year: date.getFullYear(),
  month: date.getMonth() + 1,
});

export const shiftYearMonth = (ym: YearMonth, delta: number): YearMonth => {
  const index = ym.year * 12 + (ym.month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
};

/** Chave "YYYY-MM", comparável com o prefixo de datas "YYYY-MM-DD". */
export const toMonthKey = (ym: YearMonth): string =>
  `${ym.year}-${String(ym.month).padStart(2, "0")}`;

/** Ex.: "Dezembro de 2026". */
export const formatYearMonth = (ym: YearMonth): string => {
  const label = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(ym.year, ym.month - 1, 1)));
  return label.charAt(0).toUpperCase() + label.slice(1);
};

/** Ex.: "2026-12" -> "Dezembro de 2026". */
export const formatMonthKey = (key: string): string => {
  const [year, month] = key.split("-").map(Number);
  return formatYearMonth({ year, month });
};
