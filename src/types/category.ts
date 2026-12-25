export type CategoryType = "income" | "expense";

export interface Category {
  id: string;
  name: string;
  color: string;
  type: CategoryType;
}

export interface CategoryFormData {
  name: string;
  color: string;
  type: CategoryType;
}
