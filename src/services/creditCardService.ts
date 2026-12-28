import type { ApiResponse } from "@/types/api";
import type {
  CreditCard,
  CreditCardFormData,
  CreditCardSummary,
  CreditCardInvoice,
  CreditCardInvoiceHeader,
  CreditCardImportInput,
  CreditCardImportResult,
} from "@/types/creditCard";
import api from "@/lib/axios";

export class CreditCardService {
  private static endpoint = "/credit-card";

  static async summary(month: string): Promise<CreditCardSummary[]> {
    const { data } = await api.get<ApiResponse<CreditCardSummary[]>>(
      `${this.endpoint}/summary`,
      { params: { month } }
    );
    return data.data;
  }

  static async invoice(
    id: string,
    month: string,
    page: number,
    pageSize: number
  ): Promise<CreditCardInvoice> {
    const { data } = await api.get<ApiResponse<CreditCardInvoice>>(
      `${this.endpoint}/${id}/invoice`,
      { params: { month, page, page_size: pageSize } }
    );
    return data.data;
  }

  static async setInvoicePaid(
    id: string,
    month: string,
    paidDate: string | null
  ): Promise<CreditCardInvoiceHeader> {
    const { data } = await api.patch<ApiResponse<CreditCardInvoiceHeader>>(
      `${this.endpoint}/${id}/invoice`,
      { paid_date: paidDate },
      { params: { month } }
    );
    return data.data;
  }

  static async importCSV(
    input: CreditCardImportInput,
    dryRun: boolean
  ): Promise<CreditCardImportResult> {
    const formData = new FormData();
    formData.append("file", input.file);
    formData.append("category_id", input.categoryId);
    formData.append("invoice_month", input.invoiceMonth);
    formData.append("dry_run", String(dryRun));

    const { data } = await api.post<ApiResponse<CreditCardImportResult>>(
      `${this.endpoint}/${input.cardId}/import`,
      formData,
      { headers: { "Content-Type": undefined } }
    );
    return data.data;
  }

  static async create(card: CreditCardFormData): Promise<CreditCard> {
    const { data } = await api.post<ApiResponse<CreditCard>>(this.endpoint, card);
    return data.data;
  }

  static async update(id: string, card: CreditCardFormData): Promise<CreditCard> {
    const { data } = await api.put<ApiResponse<CreditCard>>(
      `${this.endpoint}/${id}`,
      card
    );
    return data.data;
  }

  static async delete(id: string): Promise<void> {
    await api.delete(`${this.endpoint}/${id}`);
  }

  /** Lista os cartões do usuário autenticado (até 100, ordenados por nome). */
  static async list(): Promise<CreditCard[]> {
    const { data } = await api.get<ApiResponse<CreditCard[]>>(this.endpoint);
    return data.data;
  }
}
