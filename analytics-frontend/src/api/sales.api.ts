import { api } from "./client";
import type { PagedResponse, Product, Sale, SaleRequest, SalesStats, Sentiment } from "../types/sale";
import type { AdminCustomer } from "./admin.api";

export const salesApi = {
  async createSale(payload: SaleRequest): Promise<Sale> {
    const { data } = await api.post<Sale>("/api/sales", payload);
    return data;
  },

  async getAllSales(
    page = 0,
    size = 8,
    search = "",
  ): Promise<PagedResponse<Sale>> {
    const { data } = await api.get<PagedResponse<Sale>>("/api/sales", {
      params: { page, size, search },
    });
    return data;
  },

  async getStats(): Promise<SalesStats> {
    const { data } = await api.get<SalesStats>("/api/sales/stats");
    return data;
  },

  async getSaleById(id: number): Promise<Sale> {
    const { data } = await api.get<Sale>(`/api/sales/${id}`);
    return data;
  },

  async submitReview(
    saleId: number,
    rating: number,
    content: string,
    token: string,
  ) {
    const { data } = await api.post(`/api/sales/review`, {
      token,
      saleId,
      rating,
      content,
    });
    return data;
  },

  async getSentimentsBySale(saleId: number): Promise<Sentiment[]> {
    const { data } = await api.get<{ status: string; data: Sentiment[] }>(
      `/api/sentiments/sale/${saleId}`,
    );
    return data.data ?? [];
  },

  async getSentimentsByProduct(productId: number): Promise<Sentiment[]> {
    const { data } = await api.get<{ status: string; data: Sentiment[] }>(
      `/api/sentiments/product/${productId}`,
    );
    return data.data ?? [];
  },

  async getAllSentiments(limit = 1000): Promise<Sentiment[]> {
    const { data } = await api.get<{ status: string; data: Sentiment[] }>(
      `/api/sentiments`,
      { params: { limit } },
    );
    return data.data ?? [];
  },

  async getProducts(): Promise<Product[]> {
    const { data } = await api.get<Product[]>("/api/products");
    return data;
  },

  async getCustomers(): Promise<AdminCustomer[]> {
    const { data } = await api.get<AdminCustomer[]>("/api/customers");
    return data;
  },
};
