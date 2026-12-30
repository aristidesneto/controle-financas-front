import type { Transaction } from "@/types/transaction";

type RefundRules = Pick<
  Transaction,
  "type" | "is_recurring" | "recurrence_id" | "amount_cents" | "refunded_cents"
>;

/** Valor ainda estornável. O backend recusa soma acima do valor da despesa (422). */
export const remainingRefundCents = (
  transaction: Pick<Transaction, "amount_cents" | "refunded_cents">
): number => Math.max(transaction.amount_cents - transaction.refunded_cents, 0);

/** Motivo para não estornar; `null` quando pode. Espelha as regras do backend. */
export const refundBlockReason = (transaction: RefundRules): string | null => {
  if (transaction.type !== "expense") return "Só despesas podem ser estornadas.";
  if (transaction.is_recurring || transaction.recurrence_id) {
    return "Lançamentos recorrentes não podem ser estornados.";
  }
  if (remainingRefundCents(transaction) === 0) {
    return "Este lançamento já foi estornado integralmente.";
  }
  return null;
};

export const canRefundTransaction = (transaction: RefundRules): boolean =>
  refundBlockReason(transaction) === null;
