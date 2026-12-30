import type { Transaction, TransactionType } from "@/types/transaction";

export type InvoiceStatus = "empty" | "unpaid" | "partial" | "paid";

export interface CreditCardImportInput {
  cardId: string;
  categoryId: string;
  invoiceMonth: string;
  file: File;
}

export interface CreditCardImportLine {
  line: number;
  status: "new" | "existing" | "review";
  transaction_id?: string;
  candidates: string[];
  message?: string;
}

export interface CreditCardImportResult {
  dry_run: boolean;
  transactions: Transaction[];
  lines: CreditCardImportLine[];
  has_conflicts: boolean;
}

export interface CreditCardSummary {
  credit_card_id: string;
  name: string;
  /** Últimos 4 dígitos do cartão; `null` quando não informado. */
  last_four?: string | null;
  closing_day: number;
  due_day: number;
  limit_cents: number | null;
  invoice_month: string;
  closing_date: string;
  due_date: string;
  invoice_total_cents: number;
  invoice_paid_cents: number;
  invoice_status: InvoiceStatus;
  installments_count: number;
  used_limit_cents: number;
  available_limit_cents: number | null;
  best_purchase_day: number;
}

export interface CreditCardInvoiceHeader {
  credit_card_id: string;
  name: string;
  invoice_month: string;
  closing_date: string;
  due_date: string;
  total_cents: number;
  paid_cents: number;
  installments_count: number;
  status: InvoiceStatus;
  paid_date: string | null;
}

export interface CreditCardInvoiceItem {
  type: TransactionType;
  transaction_id: string;
  description: string;
  category_id: string;
  number: number;
  installment_count: number;
  amount_cents: number;
  paid_date: string | null;
  purchase_date: string;
}

export interface CreditCardInvoice extends CreditCardInvoiceHeader {
  items: CreditCardInvoiceItem[];
  pagination: {
    page: number;
    page_size: number;
    total_items: number;
    total_pages: number;
  };
}

export interface CreditCardFormData {
  name: string;
  last_four: string | null;
  closing_day: number;
  due_day: number;
  limit_cents: number | null;
}

export interface CreditCard {
  id: string;
  name: string;
  /** Últimos 4 dígitos do cartão; `null` quando não informado. */
  last_four?: string | null;
  closing_day: number;
  due_day: number;
  /** Limite em centavos; `null` quando não informado. */
  limit_cents?: number | null;
  created_at: string;
  updated_at?: string | null;
}
