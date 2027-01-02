import axios, { type InternalAxiosRequestConfig } from "axios";
import { AuthService } from "@/services/authService";
import { clearToken, getToken, setToken } from "@/lib/session";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json",
  },
  // Cookie de refresh (HttpOnly, path /api/auth) só vai com credenciais; o backend libera AllowCredentials.
  withCredentials: true,
});

const AUTH_ROUTES = ["/auth/login", "/auth/refresh", "/auth/logout"];

// Único ponto que envia o token: toda chamada da API leva Authorization.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let pendingRefresh: Promise<boolean> | null = null;

/**
 * Renova o access token pelo cookie de refresh e grava o novo token.
 * O refresh rotaciona o token, e reusar um já usado derruba a família de sessões,
 * então chamadas simultâneas compartilham a mesma renovação.
 */
export function refreshSession(): Promise<boolean> {
  pendingRefresh ??= AuthService.refresh()
    .then((session) => {
      setToken(session.access_token);
      return true;
    })
    .catch(() => {
      clearToken();
      return false;
    })
    .finally(() => {
      pendingRefresh = null;
    });
  return pendingRefresh;
}

// 401 em rota protegida: renova a sessão e repete a requisição uma vez.
// Se a renovação falhar, a sessão acabou e volta ao login.
api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (
      !axios.isAxiosError(error) ||
      error.response?.status !== 401 ||
      !error.config
    ) {
      return Promise.reject(error);
    }

    const config: InternalAxiosRequestConfig & { _retry?: boolean } =
      error.config;
    if (config._retry || AUTH_ROUTES.includes(config.url ?? "")) {
      return Promise.reject(error);
    }

    config._retry = true;
    if (!(await refreshSession())) {
      window.location.href = "/login";
      return Promise.reject(error);
    }
    return api(config);
  }
);

export default api;
