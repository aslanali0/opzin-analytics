export type { Sale, SaleRequest, Review, PagedResponse, DayStat, SalesStats, Sentiment, Product } from "./sale";
export type { LoginRequest, RegisterRequest, User } from "./auth";
export type { AdminCustomer, AdminProduct, AdminUser } from "../api/admin.api";

export type CurrencyCode = "USD" | "EUR" | "GBP" | "JPY" | "CAD" | "AUD";
export type Theme = "light" | "dark";
export type TabKey = "dashboard" | "sales" | "insights" | "customers" | "products" | "restock" | "admin" | "settings";
export type Range = "7D" | "30D" | "90D";
