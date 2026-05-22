import { api } from "./client";
import type { LoginRequest, RegisterRequest, User } from "../types/auth";

export interface UserInfo {
  username: string;
  email: string;
  role: string;
}

export const authApi = {
  async register(payload: RegisterRequest): Promise<User> {
    const { data } = await api.post<User>("/api/auth/register", payload);
    return data;
  },

  async login(payload: LoginRequest): Promise<UserInfo> {
    const { data } = await api.post<UserInfo>("/api/auth/login", payload);
    return data;
  },

  async refresh(): Promise<void> {
    await api.post("/api/auth/refresh");
  },

  async logout(): Promise<void> {
    await api.post("/api/auth/logout");
  },

  async me(): Promise<UserInfo> {
    const { data } = await api.get<UserInfo>("/api/auth/me");
    return data;
  },
};
