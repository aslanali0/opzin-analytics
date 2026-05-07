import { useState } from "react";
import type { Sale, TabKey } from "./types";
import { useTheme, useCurrency } from "./hooks/useSettings";
import { useAuth } from "./features/auth/AuthContext";
import { Sidebar } from "./components/layout/Sidebar";
import { I } from "./components/icons";
import { Dashboard } from "./pages/dashboard/Dashboard";
import { Sales } from "./pages/sales/Sales";
import { Insights } from "./pages/insights/Insights";
import { Admin } from "./pages/admin/Admin";
import { CustomersPage } from "./pages/customers/CustomersPage";
import { ProductsPage } from "./pages/products/ProductsPage";
import { RestockPage } from "./pages/restock/RestockPage";
import { SaleDrawer } from "./components/sale/SaleDrawer";
import { NewSaleModal } from "./components/sale/NewSaleModal";
import AuthPage from "./pages/auth/AuthPage";

export default function App() {
  const { isAuthenticated, loading } = useAuth();
  const { theme, setTheme } = useTheme();
  const { currency, setCurrency, locale } = useCurrency();
  const [tab, setTab] = useState<TabKey>("dashboard");
  const [drawerSale, setDrawerSale] = useState<Sale | null>(null);
  const [showNewSale, setShowNewSale] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [mobSidebar, setMobSidebar] = useState(false);

  if (loading) return null;
  if (!isAuthenticated) return <AuthPage />;

  const tabLabels: Record<TabKey, string> = {
    dashboard: "Dashboard",
    sales: "Sales",
    insights: "Insights",
    customers: "Customers",
    products: "Products",
    restock: "Restock",
    admin: "Admin Panel",
    settings: "Settings",
  };

  return (
    <div className="app">
      <Sidebar
        tab={tab}
        setTab={setTab}
        openNewSale={() => setShowNewSale(true)}
        isOpen={mobSidebar}
        onClose={() => setMobSidebar(false)}
      />
      <div className="main">
        <div className="topbar">
          <button
            className="btn btn-ghost mob-menu-btn"
            style={{ padding: "0 6px", flexShrink: 0 }}
            onClick={() => setMobSidebar(true)}
            aria-label="Open menu"
          >
            {I.menu}
          </button>
          <div className="crumbs">
            <span className="crumbs-org">Opzin Co.</span>
            <span className="crumbs-org">/</span>
            <strong>{tabLabels[tab]}</strong>
          </div>
          <div className="topbar-spacer" />
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as typeof currency)}
            className="btn"
            style={{ fontSize: 12 }}
          >
            <option value="USD">USD $</option>
            <option value="EUR">EUR €</option>
            <option value="GBP">GBP £</option>
            <option value="JPY">JPY ¥</option>
            <option value="CAD">CAD $</option>
            <option value="AUD">AUD $</option>
          </select>
          <button className="btn btn-ghost" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} title="Toggle theme">
            {theme === "dark" ? "☀" : "☾"}
          </button>
        </div>

        <div className="content">
          {tab === "dashboard" && (
            <Dashboard
              key={refreshKey}
              currency={currency}
              locale={locale}
              openTx={setDrawerSale}
              openNewSale={() => setShowNewSale(true)}
            />
          )}
          {tab === "sales" && (
            <Sales
              key={refreshKey}
              currency={currency}
              locale={locale}
              openTx={setDrawerSale}
              openNewSale={() => setShowNewSale(true)}
            />
          )}
          {tab === "insights" && <Insights currency={currency} locale={locale} />}
          {tab === "customers" && <CustomersPage currency={currency} locale={locale} />}
          {tab === "products" && <ProductsPage currency={currency} locale={locale} />}
          {tab === "restock" && <RestockPage />}
          {tab === "admin" && <Admin />}
          {tab === "settings" && (
            <div>
              <div className="page-head">
                <div>
                  <div className="page-title">Settings</div>
                  <div className="page-sub">Placeholder</div>
                </div>
              </div>
              <div className="card"><div className="card-body"><div className="empty">Settings module — coming soon.</div></div></div>
            </div>
          )}
        </div>
      </div>

      <SaleDrawer sale={drawerSale} onClose={() => setDrawerSale(null)} currency={currency} locale={locale} />
      <NewSaleModal
        open={showNewSale}
        onClose={() => setShowNewSale(false)}
        onSuccess={() => { setShowNewSale(false); setRefreshKey(k => k + 1); }}
        currency={currency}
        locale={locale}
      />
    </div>
  );
}
