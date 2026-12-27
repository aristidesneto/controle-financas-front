/** `data` de `GET /auth/me`. Sem senha. */
export interface UserResponse {
  id: string;
  name: string;
  email: string;
  initials: string;
}
