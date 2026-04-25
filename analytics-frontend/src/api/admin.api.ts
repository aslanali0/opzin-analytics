import { api } from "./client";

export type AdminCustomer = {
  id: number;
  name: string;
  email: string;
  isActive: boolean;
  createdAt: string;
};

export type AdminProduct = {
  id: number;
  name: string;
  category: string;
  pricePerUnit: number;
  stock: number;
};

export type AdminUser = {
  id: number;
  username: string;
  email: string;
  role: "ADMIN" | "USER";
  createdAt: string;
};

export const adminApi = {
  // Customers
  async getCustomers(): Promise<AdminCustomer[]> {
    const { data } = await api.get("/api/admin/customers");
    return data;
  },
  async createCustomer(name: string, email: string): Promise<AdminCustomer> {
    const { data } = await api.post("/api/admin/customers", { name, email });
    return data;
  },
  async updateCustomer(id: number, name: string, email: string): Promise<AdminCustomer> {
    const { data } = await api.put(`/api/admin/customers/${id}`, { name, email });
    return data;
  },
  async deactivateCustomer(id: number): Promise<void> {
    await api.delete(`/api/admin/customers/${id}`);
  },

  // Products
  async getProducts(): Promise<AdminProduct[]> {
    const { data } = await api.get("/api/admin/products");
    return data;
  },
  async createProduct(payload: Omit<AdminProduct, "id">): Promise<AdminProduct> {
    const { data } = await api.post("/api/admin/products", payload);
    return data;
  },
  async updateStock(id: number, stock: number): Promise<void> {
    await api.put(`/api/admin/products/${id}/stock`, { stock });
  },

  // Users
  async getUsers(): Promise<AdminUser[]> {
    const { data } = await api.get("/api/admin/users");
    return data;
  },
  async toggleRole(id: number): Promise<AdminUser> {
    const { data } = await api.put(`/api/admin/users/${id}/role`);
    return data;
  },
  async deleteUser(id: number): Promise<void> {
    await api.delete(`/api/admin/users/${id}`);
  },
};
