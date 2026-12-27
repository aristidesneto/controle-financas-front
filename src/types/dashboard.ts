import type { TransactionType } from "@/types/transaction";

/** Totais do mês de referência, em centavos. `balance_cents` pode ser negativo. */
export interface DashboardTotals {
  income_cents: number;
  expense_cents: number;
  balance_cents: number;
}

/** Despesa não paga a vencer. Parcelas do mesmo lançamento compartilham `id`. */
export interface DashboardDueItem {
  id: string;
  description: string;
  due_date: string;
  amount_cents: number;
}

/** Despesas não pagas com vencimento na janela `days`, a partir de hoje (servidor). */
export interface DashboardDueSoon {
  days: number;
  count: number;
  amount_cents: number;
  /** Até 5 itens, do vencimento mais próximo para o mais distante. */
  items: DashboardDueItem[];
}

/** Série mensal. `month` no formato YYYY-MM. */
export interface DashboardMonth {
  month: string;
  income_cents: number;
  expense_cents: number;
}

export interface DashboardCategoryExpense {
  category_id: string;
  name: string;
  color: string;
  amount_cents: number;
}

export interface DashboardRecentTransaction {
  id: string;
  transaction_date: string;
  description: string;
  category_name: string;
  type: TransactionType;
  amount_cents: number;
}

export interface DashboardSummary {
  month: string;
  totals: DashboardTotals;
  due_soon: DashboardDueSoon;
  monthly: DashboardMonth[];
  expenses_by_category: DashboardCategoryExpense[];
  recent_transactions: DashboardRecentTransaction[];
}
