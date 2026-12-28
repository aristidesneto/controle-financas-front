import type { Installment, Transaction } from "@/types/transaction";
import { toMonthKey, type YearMonth } from "@/helpers/month";

/**
 * Uma ocorrência de um lançamento no calendário: o pagamento único ou uma parcela.
 * `date` (YYYY-MM-DD) define o mês da ocorrência: fatura (cartão) ou vencimento da parcela, a mesma regra do servidor.
 */
export interface TransactionOccurrence {
  key: string;
  transaction: Transaction;
  installment: Installment;
  date: string;
  dueDate: string;
  amountCents: number;
}

export type OccurrenceStatus = "pago" | "vencido" | "aberto";

/** Toda ocorrência vem de uma parcela; o servidor sempre cria ao menos a parcela 1. */
export const expandOccurrences = (
  transactions: Transaction[]
): TransactionOccurrence[] =>
  transactions.flatMap((transaction): TransactionOccurrence[] => {
    return transaction.installments.map((installment) => ({
      key: `${transaction.id}-${installment.number}`,
      transaction,
      installment,
      // Cartão: o mês da ocorrência é o da fatura, como no servidor.
      date: installment.invoice_month
        ? `${installment.invoice_month}-01`
        : installment.due_date.slice(0, 10),
      dueDate: installment.due_date.slice(0, 10),
      amountCents: installment.amount_cents,
    }));
  });

/** Pago se há data de pagamento; senão vencido quando o vencimento já passou. `today` é YYYY-MM-DD. */
export const occurrenceStatus = (
  occurrence: TransactionOccurrence,
  today: string
): OccurrenceStatus => {
  if (occurrence.installment.paid_date) return "pago";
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
