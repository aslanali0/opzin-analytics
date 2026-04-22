import { api } from "./client";
import type { Sale, SaleRequest } from "../types/sale";

export const salesApi = {
  async createSale(payload: SaleRequest): Promise<Sale> {
    const { data } = await api.post<Sale>("/api/sales", payload);
    return data;
  },
  async getAllSales(): Promise<Sale[]> {
    const { data } = await api.get<Sale[]>("/api/sales");
    return data;
  },
  async getSaleById(id: number): Promise<Sale> {
    const { data } = await api.get<Sale>(`/api/sales/${id}`);
    return data;
  },
};
