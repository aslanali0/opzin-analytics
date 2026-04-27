import { useEffect, useMemo, useState } from "react";
import { salesApi } from "../../api/sales.api";
import type { CurrencyCode, Product, Sale, Sentiment } from "../../types";
import { I } from "../../components/icons";
import { fmtMoney, fmtMoneyExact } from "../../lib/format";

type EnrichedProduct = Product & {
  salesCount: number;
  totalRevenue: number;
  reviewCount: number;
  satisfactionRate: number | null;
  posCount: number;
  negCount: number;
  neuCount: number;
};

type SortKey = "name" | "pricePerUnit" | "salesCount" | "totalRevenue" | "reviewCount" | "satisfactionRate";
type SortDir = "asc" | "desc";

function SatisfactionBadge({ rate }: { rate: number | null }) {
  if (rate === null) return <span style={{ color: "var(--muted)", fontSize: 12 }}>—</span>;
  const cls = rate >= 70 ? "pos" : rate >= 40 ? "warn" : "neg";
  return <span className={`badge ${cls}`}><span className="dot" />{rate.toFixed(0)}%</span>;
}

interface Props {
  currency: CurrencyCode;
  locale: string;
}

export function ProductsPage({ currency, locale }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [allSales, setAllSales] = useState<Sale[]>([]);
  const [allSentiments, setAllSentiments] = useState<Sentiment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("totalRevenue");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  useEffect(() => {
    Promise.all([
      salesApi.getProducts(),
      salesApi.getAllSales(0, 1000),
      salesApi.getAllSentiments(),
    ])
      .then(([prods, salesRes, sentiments]) => {
        setProducts(prods);
        setAllSales(salesRes.content);
        setAllSentiments(sentiments);
      })
      .finally(() => setLoading(false));
  }, []);

  const enriched = useMemo<EnrichedProduct[]>(() => {
    return products.map((p) => {
      const productSales = allSales.filter((s) => s.productId === p.id);
      const sentiments = allSentiments.filter((s) => s.productId === p.id);
      const posCount = sentiments.filter((s) => s.sentiment === "positive").length;
      const negCount = sentiments.filter((s) => s.sentiment === "negative").length;
      const neuCount = sentiments.filter((s) => s.sentiment === "neutral").length;
      return {
        ...p,
        salesCount: productSales.length,
        totalRevenue: productSales.reduce((sum, s) => sum + (s.totalAmount ?? 0), 0),
        reviewCount: productSales.filter((s) => s.hasReview).length,
        satisfactionRate: sentiments.length > 0 ? (posCount * 100 + neuCount * 50) / (sentiments.length * 100) * 100 : null,
        posCount,
        negCount,
        neuCount,
      };
    });
  }, [products, allSales, allSentiments]);

  const categories = useMemo(
    () => [...new Set(products.map((p) => p.category))].sort(),
    [products]
  );

  const toggleSort = (k: SortKey) => {
    if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(k); setSortDir("desc"); }
  };

  const displayed = useMemo(() => {
    const q = search.toLowerCase();
    const out = enriched.filter(
      (p) =>
        (p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)) &&
        (categoryFilter === "" || p.category === categoryFilter)
    );
    return out.sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortKey === "name") return a.name.localeCompare(b.name) * dir;
      if (sortKey === "pricePerUnit") return (a.pricePerUnit - b.pricePerUnit) * dir;
      if (sortKey === "salesCount") return (a.salesCount - b.salesCount) * dir;
      if (sortKey === "totalRevenue") return (a.totalRevenue - b.totalRevenue) * dir;
      if (sortKey === "reviewCount") return (a.reviewCount - b.reviewCount) * dir;
      if (sortKey === "satisfactionRate") return ((a.satisfactionRate ?? -1) - (b.satisfactionRate ?? -1)) * dir;
      return 0;
    });
  }, [enriched, search, categoryFilter, sortKey, sortDir]);

  const SortHeader = ({ k, children, align }: { k: SortKey; children: React.ReactNode; align?: "right" }) => (
    <th
      onClick={() => toggleSort(k)}
      className={sortKey === k ? "sorted" : ""}
      style={{ textAlign: align ?? "left", cursor: "pointer", userSelect: "none" }}
    >
      {children}
      <span className="sort-ind">{sortKey === k ? (sortDir === "asc" ? "▲" : "▼") : "▲▼"}</span>
    </th>
  );

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 240 }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Products</div>
          <div className="page-sub">{products.length} products</div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <div className="search" style={{ flex: "1 1 240px", maxWidth: 340 }}>
          <span style={{ display: "flex", width: 15, height: 15, color: "var(--muted)" }}>{I.search}</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
          />
        </div>
        {categories.length > 0 && (
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="btn"
            style={{ fontSize: 12 }}
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        )}
      </div>

      <div className="card">
        <div style={{ overflowX: "auto" }}>
          <table className="tx-table">
            <thead>
              <tr>
                <th style={{ width: 36 }}>#</th>
                <SortHeader k="name">Product</SortHeader>
                <SortHeader k="pricePerUnit" align="right">Price</SortHeader>
                <SortHeader k="salesCount" align="right">Sales</SortHeader>
                <SortHeader k="totalRevenue" align="right">Revenue</SortHeader>
                <SortHeader k="reviewCount" align="right">Reviews</SortHeader>
                <SortHeader k="satisfactionRate">Satisfaction</SortHeader>
              </tr>
            </thead>
            <tbody>
              {displayed.length === 0 && (
                <tr>
                  <td colSpan={7}><div className="empty">No products found.</div></td>
                </tr>
              )}
              {displayed.map((p, i) => (
                <tr key={p.id}>
                  <td className="mono" style={{ color: "var(--muted-2)", fontSize: 12 }}>{i + 1}</td>
                  <td>
                    <span style={{ fontWeight: 500 }}>{p.name}</span>
                    <span className="badge" style={{ marginLeft: 8 }}>
                      <span className="dot" />{p.category}
                    </span>
                  </td>
                  <td className="amount" style={{ textAlign: "right" }}>
                    {fmtMoneyExact(p.pricePerUnit, currency, locale)}
                  </td>
                  <td className="mono" style={{ textAlign: "right" }}>{p.salesCount}</td>
                  <td className="amount" style={{ textAlign: "right" }}>
                    {fmtMoney(p.totalRevenue, currency, locale)}
                  </td>
                  <td className="mono" style={{ textAlign: "right" }}>
                    {p.reviewCount > 0 ? p.reviewCount : <span style={{ color: "var(--muted)" }}>—</span>}
                  </td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <SatisfactionBadge rate={p.satisfactionRate} />
                      {p.satisfactionRate !== null && (
                        <div style={{ display: "flex", height: 4, width: 56, borderRadius: 2, overflow: "hidden", gap: "1px" }}>
                          {p.posCount > 0 && <div style={{ flex: p.posCount, background: "var(--pos)" }} />}
                          {p.neuCount > 0 && <div style={{ flex: p.neuCount, background: "var(--warn)" }} />}
                          {p.negCount > 0 && <div style={{ flex: p.negCount, background: "var(--neg)" }} />}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
