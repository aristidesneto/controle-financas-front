export interface LoginCredentials {
  email: string;
  password: string;
}

/** `data` de `POST /auth/login`. O refresh token vem em cookie HttpOnly, não no corpo. */
export interface AuthSession {
  access_token: string;
  token_type: string;
  /** Validade do access token, em segundos. */
  expires_in: number;
}
