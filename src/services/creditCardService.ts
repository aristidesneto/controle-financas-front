import type { ApiResponse } from "@/types/api";
import type { CreditCard } from "@/types/creditCard";
import api from "@/lib/axios";

export class CreditCardService {
  private static endpoint = "/credit-card";

  /** Lista os cartões do usuário autenticado (até 100, ordenados por nome). */
  static async list(): Promise<CreditCard[]> {
    const { data } = await api.get<ApiResponse<CreditCard[]>>(this.endpoint);
    return data.data;
  }
}
