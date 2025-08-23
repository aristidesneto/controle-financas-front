export type CategoryType = "income" | "expense";

export interface Category {
  id: string;
  user_id: string;
  name: string;
  color: string;
  type: CategoryType;
}

export interface CategoryFormData {
  user_id: string;
  name: string;
  color: string;
  type: CategoryType;
}
