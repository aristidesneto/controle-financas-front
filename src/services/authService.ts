import type { ApiResponse } from "@/types/api";
import type { AuthSession, LoginCredentials } from "@/types/auth";
import type { UserResponse } from "@/types/user";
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

  /** Usuário dono do token atual. */
  static async me(): Promise<UserResponse> {
    const { data } = await api.get<ApiResponse<UserResponse>>("/auth/me");
    return data.data;
  }

  /** Renova o access token pelo cookie de refresh, que é rotacionado no servidor. */
  static async refresh(): Promise<AuthSession> {
    const { data } = await api.post<ApiResponse<AuthSession>>("/auth/refresh");
    return data.data;
  }

  /** Revoga a sessão no servidor. A rota é pública. */
  static async logout(): Promise<void> {
    await api.post("/auth/logout");
  }
}
