import type { Installment, Transaction } from "@/types/transaction";
import { toMonthKey, type YearMonth } from "@/helpers/month";

/**
 * Uma ocorrência de um lançamento no calendário: o pagamento único ou uma parcela.
 * `date` (YYYY-MM-DD) define o mês da ocorrência: vencimento da parcela ou, à vista,
 * `transaction_date`, a mesma regra do servidor.
 */
export interface TransactionOccurrence {
  key: string;
  transaction: Transaction;
  installment: Installment | null;
  date: string;
  dueDate: string;
  amountCents: number;
}

export type OccurrenceStatus = "pago" | "vencido" | "aberto";

/** Lançamento parcelado gera uma ocorrência por parcela; os demais geram uma. */
export const expandOccurrences = (
  transactions: Transaction[]
): TransactionOccurrence[] =>
  transactions.flatMap((transaction): TransactionOccurrence[] => {
    if (!transaction.installments?.length) {
      return [
        {
          key: transaction.id,
          transaction,
          installment: null,
          // Cartão entra na fatura: o servidor já calcula due_date no mês da fatura.
          date: (transaction.payment_method === "credit_card"
            ? transaction.due_date
            : transaction.transaction_date
          ).slice(0, 10),
          dueDate: transaction.due_date.slice(0, 10),
          amountCents: transaction.amount_cents,
        },
      ];
    }
    return transaction.installments.map((installment) => ({
      key: `${transaction.id}-${installment.number}`,
      transaction,
      installment,
      date: installment.due_date.slice(0, 10),
      dueDate: installment.due_date.slice(0, 10),
      amountCents: installment.amount_cents,
    }));
  });

/** Pago se há data de pagamento; senão vencido quando o vencimento já passou. `today` é YYYY-MM-DD. */
export const occurrenceStatus = (
  occurrence: TransactionOccurrence,
  today: string
): OccurrenceStatus => {
  const paidDate = occurrence.installment
    ? occurrence.installment.paid_date
    : occurrence.transaction.paid;
  if (paidDate) return "pago";
  return occurrence.dueDate < today ? "vencido" : "aberto";
};

/** Data local no formato YYYY-MM-DD. */
export const toIsoDate = (date: Date): string => {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

export const occurrencesInMonth = (
  occurrences: TransactionOccurrence[],
  ym: YearMonth
): TransactionOccurrence[] => {
  const key = toMonthKey(ym);
  return occurrences.filter((o) => o.date.startsWith(key));
};
