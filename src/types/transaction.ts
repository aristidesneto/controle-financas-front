import type { CategoryType } from "@/types/category";

/** Tipo como a API devolve. `refund` é estorno de uma despesa (`refund_of_id`). */
export type TransactionType = Extract<CategoryType, "income" | "expense"> | "refund";
/** Tipo aceito pelo formulário: estorno nasce só pelo endpoint de estornos. */
export type TransactionFormType = Exclude<TransactionType, "refund">;
/** Filtro de tipo da listagem. `all` não filtra por tipo. */
export type TransactionTypeFilter = TransactionFormType | "all";

export type PaymentMethod =
  | "cash"
  | "bank_transfer"
  | "credit_card"
  | "debit_card"
  | "pix";

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  cash: "Dinheiro",
  bank_transfer: "Transferência bancária",
  credit_card: "Cartão de crédito",
  debit_card: "Cartão de débito",
  pix: "PIX",
};

export interface Installment {
  number: number;
  due_date: string;
  amount_cents: number;
  paid_date?: string | null;
  /** Fatura (YYYY-MM) da parcela. Presente somente em lançamentos com cartão. */
  invoice_month?: string | null;
}

export interface Transaction {
  id: string;
  category_id: string;
  type: TransactionType;
  amount_cents: number;
  description: string;
  notes?: string;
  payment_method: PaymentMethod;
  /** Presente somente com `payment_method` `credit_card`. */
  credit_card_id?: string;
  /** Fatura (YYYY-MM) do lançamento com cartão. Gerado pelo servidor. */
  invoice_month?: string | null;
  transaction_date: string;
  due_date: string;
  installment_count?: number;
  /** Sempre presente: à vista tem uma parcela (número 1). */
  installments: Installment[];
  is_recurring: boolean;
  /** Data limite da série (inclusive). Nulo ou ausente sem término ou sem recorrência. */
  recurrence_end?: string | null;
  /** Série: ocorrências criadas juntas compartilham o mesmo id. Nulo sem recorrência. */
  recurrence_id?: string | null;
  /** Estorno: id da despesa estornada. Presente somente com `type` `refund`. */
  refund_of_id?: string | null;
  /** Soma dos estornos da despesa em centavos; 0 sem estorno e em não despesas. Gerado pelo servidor. */
  refunded_cents: number;
  created_at: string;
  updated_at?: string | null;
}

/** Dados do formulário. Datas no formato YYYY-MM-DD. */
export interface TransactionFormData {
  category_id: string;
  type: TransactionFormType;
  amount_cents: number;
  description: string;
  notes: string;
  payment_method: PaymentMethod;
  transaction_date: string;
  /** Ausente com `credit_card`: o servidor calcula o vencimento a partir do cartão. */
  due_date?: string;
  installment_count: number;
  is_recurring: boolean;
  /** Data limite da série (YYYY-MM-DD). Omitido sem término. */
  recurrence_end?: string;
  /** Enviado somente com `payment_method` `credit_card`; o backend rejeita nas demais formas. */
  credit_card_id?: string;
  /** Fatura (YYYY-MM) de vencimento. Opcional com `credit_card`; omitido, o servidor usa a data da compra. */
  invoice_month?: string;
}

/** Estorno de despesa. Datas YYYY-MM-DD. Categoria, cartão e forma de pagamento vêm da despesa. */
export interface RefundFormData {
  amount_cents: number;
  description: string;
  notes: string;
  transaction_date: string;
  /** Ausente com cartão: o servidor calcula o vencimento. */
  due_date?: string;
  /** Fatura (YYYY-MM) do estorno com cartão. Omitido, o servidor usa a data do estorno. */
  invoice_month?: string;
  /** Parcelas do estorno (1 a 360). Uma parcela quando 1. */
  installment_count: number;
}

/** Frequência da recorrência. A API só cria séries mensais. */
export type RecurrenceFrequency = "monthly";

export const recurrenceFrequencyLabels: Record<RecurrenceFrequency, string> = {
  monthly: "Mensal",
};

/** Escopo da remoção: `one` só esta; `future` esta e as seguintes; `all` a série inteira. */
export type DeleteScope = "one" | "future" | "all";
