import { useEffect, useState } from "react";
import type { Theme, CurrencyCode } from "../types";
import { CURRENCIES } from "../lib/format";

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem("opzin.theme") as Theme) || "light",
  );
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("opzin.theme", theme);
  }, [theme]);
  return { theme, setTheme };
}

export function useCurrency() {
  const [currency, setCurrency] = useState<CurrencyCode>(
    () => (localStorage.getItem("opzin.currency") as CurrencyCode) || "USD",
  );
  useEffect(() => { localStorage.setItem("opzin.currency", currency); }, [currency]);
  const locale = CURRENCIES.find((c) => c.code === currency)?.locale ?? "en-US";
  return { currency, setCurrency, locale };
}
