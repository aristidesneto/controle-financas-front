import axios from "axios";
import type { ApiResponse, FieldError } from "@/types/api";
import type {
  DeleteScope,
  RefundFormData,
  Transaction,
  TransactionFormData,
  TransactionTypeFilter,
} from "@/types/transaction";
import api from "@/lib/axios";
import { translateTransactionError } from "@/helpers/transactionErrors";

/** Datas viajam como RFC3339 em meio-dia UTC, para não mudar de dia entre fusos. */
const toApiDate = (date: string) => `${date}T12:00:00Z`;

const toPayload = ({
  due_date,
  recurrence_end,
  ...data
}: TransactionFormData) => ({
  ...data,
  transaction_date: toApiDate(data.transaction_date),
  ...(due_date ? { due_date: toApiDate(due_date) } : {}),
  ...(recurrence_end ? { recurrence_end: toApiDate(recurrence_end) } : {}),
});

/** Estorno: vencimento só sem cartão; fatura e parcelas seguem o body da API. */
const toRefundPayload = ({ due_date, ...data }: RefundFormData) => ({
  ...data,
  transaction_date: toApiDate(data.transaction_date),
  ...(due_date ? { due_date: toApiDate(due_date) } : {}),
});

/** Extrai os erros por campo de uma resposta 422 do backend. */
export function getTransactionFieldErrors(
  err: unknown
): Record<string, string> | null {
  if (!axios.isAxiosError(err) || err.response?.status !== 422) return null;
  const fields: FieldError[] = err.response.data?.fields ?? [];
  return Object.fromEntries(
    fields.map((f) => [f.field, translateTransactionError(f.message)])
  );
}

/** Exclusão de despesa com estornos: o backend responde 409. */
export function isTransactionInUseError(err: unknown): boolean {
  return axios.isAxiosError(err) && err.response?.status === 409;
}

export class TransactionService {
  private static endpoint = "/transaction";

  /** Lista lançamentos do mês (YYYY-MM) e do tipo informados; o servidor filtra. */
  static async list(filters: {
    month: string;
    type: TransactionTypeFilter;
  }): Promise<Transaction[]> {
    const { data } = await api.get<ApiResponse<Transaction[]>>(this.endpoint, {
      params: filters,
    });
    return data.data;
  }

  static async getById(id: string): Promise<Transaction> {
    const { data } = await api.get<ApiResponse<Transaction>>(`${this.endpoint}/${id}`);
    return data.data;
  }

  static async create(input: TransactionFormData): Promise<Transaction> {
    const { data } = await api.post<ApiResponse<Transaction>>(
      this.endpoint,
      toPayload(input)
    );
    return data.data;
  }

  static async update(
    id: string,
    input: TransactionFormData
  ): Promise<Transaction> {
    const { data } = await api.put<ApiResponse<Transaction>>(
      `${this.endpoint}/${id}`,
      toPayload(input)
    );
    return data.data;
  }

  /** Marca (`paidDate` YYYY-MM-DD) ou desmarca (`null`) a parcela. Em cartão, vale para a fatura inteira. */
  static async setInstallmentPaid(
    id: string,
    number: number,
    paidDate: string | null
  ): Promise<Transaction> {
    const { data } = await api.patch<ApiResponse<Transaction>>(
      `${this.endpoint}/${id}/installments/${number}`,
      { paid_date: paidDate ? toApiDate(paidDate) : null }
    );
    return data.data;
  }

  /** Estorna uma despesa: cria um lançamento `refund` ligado a ela. */
  static async refund(id: string, input: RefundFormData): Promise<Transaction> {
    const { data } = await api.post<ApiResponse<Transaction>>(
      `${this.endpoint}/${id}/refunds`,
      toRefundPayload(input)
    );
    return data.data;
  }

  static async delete(id: string, scope: DeleteScope = "one"): Promise<void> {
    await api.delete(`${this.endpoint}/${id}`, { params: { scope } });
  }
}
