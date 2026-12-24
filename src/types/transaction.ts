import type { CategoryType } from "@/types/category";

export type TransactionType = Extract<CategoryType, "income" | "expense">;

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
  amount: number;
  paid_date?: string | null;
}

export interface Transaction {
  id: string;
  user_id: string;
  category_id: string;
  type: TransactionType;
  amount: number;
  description: string;
  notes?: string;
  payment_method: PaymentMethod;
  transaction_date: string;
  due_date: string;
  paid?: string | null;
  installment_count?: number;
  installments?: Installment[];
  created_at: string;
  updated_at?: string | null;
}

/** Dados do formulário. Datas no formato YYYY-MM-DD. */
export interface TransactionFormData {
  user_id: string;
  category_id: string;
  type: TransactionType;
  amount: number;
  description: string;
  notes: string;
  payment_method: PaymentMethod;
  transaction_date: string;
  due_date: string;
  installment_count: number;
}
