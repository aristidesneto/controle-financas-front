export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** Erro por campo (`fields` de uma resposta 422). */
export interface FieldError {
  field: string;
  message: string;
}

/** Corpo de erro 400/401/404/500 do contrato. */
export interface ErrorResponse {
  error: string;
}

/** Corpo de erro 422 do contrato. */
export interface ValidationErrorResponse extends ErrorResponse {
  fields: FieldError[];
}
