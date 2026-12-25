export interface CreditCard {
  id: string;
  name: string;
  closing_day: number;
  due_day: number;
  /** Limite em centavos; `null` quando não informado. */
  limit_cents?: number | null;
  created_at: string;
  updated_at?: string | null;
}
