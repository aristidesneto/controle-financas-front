import type { Category } from "@/types/category";
import type { ApiResponse } from "@/types/api";
import api from "@/lib/axios";

export class CategoryService {
  private static endpoint = "/category";

  /**
   * Busca todas as categorias sem paginação
   * @returns
   */
  static async getAllWithoutPagination(): Promise<Category[]> {
    const { data } = await api.get<ApiResponse<Category[]>>(
      `${this.endpoint}/all`
    );
    return data.data;
  }

  /**
   * Cadastra uma categoria
   */
  static async create(category: Omit<Category, "id">): Promise<Category> {
    const { data } = await api.post<ApiResponse<Category>>(
      this.endpoint,
      category
    );
    return data.data;
  }

  /**
   * Atualiza uma categoria
   * @param category
   * @returns
   */
  static async update(
    id: string,
    category: Omit<Category, "id">
  ): Promise<Category> {
    const { data } = await api.put<ApiResponse<Category>>(
      `${this.endpoint}/${id}`,
      category
    );
    return data.data;
  }

  /**
   *  Remove uma categoria
   * @param id
   * @returns
   */
  static async delete(id: string): Promise<void> {
    return await api.delete(`${this.endpoint}/${id}`);
  }
}
