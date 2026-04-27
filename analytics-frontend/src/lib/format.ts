import type { CurrencyCode } from "../types";

export const fmtMoney = (n: number, currency: CurrencyCode = "USD", locale = "en-US"): string =>
  new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: n >= 1000 ? 0 : 2 }).format(n ?? 0);

export const fmtMoneyExact = (n: number, currency: CurrencyCode = "USD", locale = "en-US"): string =>
  new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n ?? 0);

export const fmtNum = (n: number, locale = "en-US"): string => new Intl.NumberFormat(locale).format(n ?? 0);

export const fmtDate = (d: Date | string): string =>
  (d instanceof Date ? d : new Date(d)).toLocaleDateString("en-US", { month: "short", day: "numeric" });

export const fmtDateTime = (d: Date | string): string =>
  (d instanceof Date ? d : new Date(d)).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

export const initials = (name = ""): string =>
  name.split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();

export const avatarColor = (name = ""): string => {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return `oklch(0.92 0.04 ${h % 360})`;
};

export const CURRENCIES: { code: CurrencyCode; label: string; locale: string }[] = [
  { code: "USD", label: "US Dollar (USD $)", locale: "en-US" },
  { code: "EUR", label: "Euro (EUR €)", locale: "de-DE" },
  { code: "GBP", label: "British Pound (GBP £)", locale: "en-GB" },
  { code: "JPY", label: "Japanese Yen (JPY ¥)", locale: "ja-JP" },
  { code: "CAD", label: "Canadian Dollar (CAD $)", locale: "en-CA" },
  { code: "AUD", label: "Australian Dollar (AUD $)", locale: "en-AU" },
];
