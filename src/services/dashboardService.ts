import type { ApiResponse } from "@/types/api";
import type { DashboardSummary } from "@/types/dashboard";
import api from "@/lib/axios";

export class DashboardService {
  private static endpoint = "/dashboard/summary";

  /** Resumo do mês atual (padrão do servidor) para o dashboard. */
  static async getSummary(): Promise<DashboardSummary> {
    const { data } = await api.get<ApiResponse<DashboardSummary>>(
      this.endpoint
    );
    return data.data;
  }
}
