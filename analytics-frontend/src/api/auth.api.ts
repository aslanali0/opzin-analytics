import { api } from "./client";
import type { LoginRequest, RegisterRequest, User } from "../types/auth";

export const authApi = {
  async register(payload: RegisterRequest): Promise<User> {
    const { data } = await api.post<User>("/api/auth/register", payload);
    return data;
  },

  async login(payload: LoginRequest): Promise<string> {
    const { data } = await api.post<string>("/api/auth/login", payload);
    return data;
  },
};
