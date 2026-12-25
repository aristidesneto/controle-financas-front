import type { ApiResponse } from "@/types/api";
import type { AuthSession, LoginCredentials } from "@/types/auth";
import api from "@/lib/axios";

export class AuthService {
  /** Autentica com e-mail e senha e devolve a sessão com o access token. */
  static async login(credentials: LoginCredentials): Promise<AuthSession> {
    const { data } = await api.post<ApiResponse<AuthSession>>(
      "/auth/login",
      credentials
    );
    return data.data;
  }

  /** Revoga a sessão no servidor. A rota é pública. */
  static async logout(): Promise<void> {
    await api.post("/auth/logout");
  }
}
