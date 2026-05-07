import { useEffect, useMemo, useState } from "react";
import { salesApi } from "../../api/sales.api";
import type { Product, Sale, Sentiment } from "../../types";
import { I } from "../../components/icons";

type UrgencyLabel = "Critical" | "High" | "Medium" | "Low";

type RestockItem = Product & {
  salesCount: number;
  avgRating: number | null;
  ratingCount: number;
  posCount: number;
  negCount: number;
  neuCount: number;
  negRatio: number | null;
  urgencyScore: number;
  urgencyLabel: UrgencyLabel;
};

const STOCK_THRESHOLD = 50;

function computeUrgency(
  stock: number,
  salesCount: number,
  maxSales: number,
  negRatio: number | null,
  avgRating: number | null,
): { score: number; label: UrgencyLabel } {
  const stockScore = Math.max(0, 1 - stock / STOCK_THRESHOLD);
  const velocityScore = maxSales > 0 ? salesCount / maxSales : 0;
  const sentimentScore = negRatio ?? 0;
  const ratingScore = avgRating != null ? (5 - avgRating) / 4 : 0;

  const score =
    0.45 * stockScore +
    0.25 * velocityScore +
    0.20 * sentimentScore +
    0.10 * ratingScore;

  const label: UrgencyLabel =
    score >= 0.65 ? "Critical" :
    score >= 0.40 ? "High" :
    score >= 0.18 ? "Medium" : "Low";

  return { score, label };
}

function UrgencyBadge({ label }: { label: UrgencyLabel }) {
  const cls = label === "Critical" ? "neg" : label === "High" ? "warn" : label === "Medium" ? "" : "pos";
  return (
    <span className={`badge ${cls}`}>
      <span className="dot" />
      {label}
    </span>
  );
}

function StockBar({ stock }: { stock: number }) {
  const pct = Math.min(100, (stock / STOCK_THRESHOLD) * 100);
  const color = stock === 0 ? "var(--neg)" : stock < 15 ? "var(--neg)" : stock < 30 ? "var(--warn)" : "var(--pos)";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span
        className="mono"
        style={{
          minWidth: 28,
          textAlign: "right",
          color: stock < 15 ? "var(--neg)" : stock < 30 ? "var(--warn)" : "var(--ink)",
          fontWeight: stock < 15 ? 600 : 400,
        }}
      >
        {stock}
      </span>
      <div style={{ width: 52, height: 4, borderRadius: 2, background: "var(--line)", overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 2 }} />
      </div>
    </div>
  );
}

function RatingStars({ rating }: { rating: number | null }) {
  if (rating === null) return <span style={{ color: "var(--muted)", fontSize: 12 }}>—</span>;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
      <span style={{ fontSize: 12, fontWeight: 500, color: rating < 2.5 ? "var(--neg)" : rating < 3.5 ? "var(--warn)" : "var(--pos)" }}>
        {rating.toFixed(1)}
      </span>
      <div style={{ display: "flex", gap: 1 }}>
        {[1, 2, 3, 4, 5].map((s) => (
          <svg key={s} viewBox="0 0 10 10" style={{ width: 10, height: 10 }}>
            <polygon
              points="5,1 6.2,3.8 9,4.1 7,6 7.6,9 5,7.5 2.4,9 3,6 1,4.1 3.8,3.8"
              fill={s <= Math.round(rating) ? "var(--warn)" : "var(--line)"}
            />
          </svg>
        ))}
      </div>
    </div>
  );
}

type SortKey = "name" | "stock" | "salesCount" | "negRatio" | "avgRating" | "urgencyScore";
type SortDir = "asc" | "desc";
type FilterLabel = "All" | UrgencyLabel;

interface Props {
  currency?: string;
  locale?: string;
}

export function RestockPage(_props: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [allSales, setAllSales] = useState<Sale[]>([]);
  const [allSentiments, setAllSentiments] = useState<Sentiment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [urgencyFilter, setUrgencyFilter] = useState<FilterLabel>("All");
  const [sortKey, setSortKey] = useState<SortKey>("urgencyScore");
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

  const enriched = useMemo<RestockItem[]>(() => {
    const maxSales = Math.max(...products.map((p) => allSales.filter((s) => s.productId === p.id).length), 1);

    return products.map((p) => {
      const productSales = allSales.filter((s) => s.productId === p.id);
      const sentiments = allSentiments.filter((s) => s.productId === p.id);

      const posCount = sentiments.filter((s) => s.sentiment === "positive").length;
      const negCount = sentiments.filter((s) => s.sentiment === "negative").length;
      const neuCount = sentiments.filter((s) => s.sentiment === "neutral").length;
      const negRatio = sentiments.length > 0 ? negCount / sentiments.length : null;

      const ratedSales = productSales.filter((s) => s.hasReview && s.reviewRating != null);
      const avgRating = ratedSales.length > 0
        ? ratedSales.reduce((sum, s) => sum + (s.reviewRating ?? 0), 0) / ratedSales.length
        : null;

      const { score, label } = computeUrgency(p.stock, productSales.length, maxSales, negRatio, avgRating);

      return {
        ...p,
        salesCount: productSales.length,
        avgRating,
        ratingCount: ratedSales.length,
        posCount,
        negCount,
        neuCount,
        negRatio,
        urgencyScore: score,
        urgencyLabel: label,
      };
    });
  }, [products, allSales, allSentiments]);

  const counts = useMemo(() => ({
    critical: enriched.filter((p) => p.urgencyLabel === "Critical").length,
    high: enriched.filter((p) => p.urgencyLabel === "High").length,
    lowStock: enriched.filter((p) => p.stock < 20).length,
    noStock: enriched.filter((p) => p.stock === 0).length,
  }), [enriched]);

  const categories = useMemo(() => [...new Set(products.map((p) => p.category))].sort(), [products]);

  const toggleSort = (k: SortKey) => {
    if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(k); setSortDir("desc"); }
  };

  const displayed = useMemo(() => {
    const q = search.toLowerCase();
    const out = enriched.filter((p) =>
      (p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)) &&
      (categoryFilter === "" || p.category === categoryFilter) &&
      (urgencyFilter === "All" || p.urgencyLabel === urgencyFilter)
    );
    return out.sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortKey === "name") return a.name.localeCompare(b.name) * dir;
      if (sortKey === "stock") return (a.stock - b.stock) * dir;
      if (sortKey === "salesCount") return (a.salesCount - b.salesCount) * dir;
      if (sortKey === "negRatio") return ((a.negRatio ?? -1) - (b.negRatio ?? -1)) * dir;
      if (sortKey === "avgRating") return ((a.avgRating ?? -1) - (b.avgRating ?? -1)) * dir;
      if (sortKey === "urgencyScore") return (a.urgencyScore - b.urgencyScore) * dir;
      return 0;
    });
  }, [enriched, search, categoryFilter, urgencyFilter, sortKey, sortDir]);

  const SortHeader = ({
    k,
    children,
    align,
  }: {
    k: SortKey;
    children: React.ReactNode;
    align?: "right" | "center";
  }) => (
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

  const filterButtons: FilterLabel[] = ["All", "Critical", "High", "Medium", "Low"];

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Restock Recommendations</div>
          <div className="page-sub">Products ranked by restock urgency — based on stock level, sales velocity, sentiment, and review ratings</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, marginBottom: 20 }}>
        <div className="card" style={{ padding: "12px 16px" }}>
          <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 4, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em" }}>Critical</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: counts.critical > 0 ? "var(--neg)" : "var(--ink)" }}>{counts.critical}</div>
          <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 2 }}>products</div>
        </div>
        <div className="card" style={{ padding: "12px 16px" }}>
          <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 4, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em" }}>High Priority</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: counts.high > 0 ? "var(--warn)" : "var(--ink)" }}>{counts.high}</div>
          <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 2 }}>products</div>
        </div>
        <div className="card" style={{ padding: "12px 16px" }}>
          <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 4, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em" }}>Low Stock</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: counts.lowStock > 0 ? "var(--warn)" : "var(--ink)" }}>{counts.lowStock}</div>
          <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 2 }}>under 20 units</div>
        </div>
        <div className="card" style={{ padding: "12px 16px" }}>
          <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 4, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em" }}>Out of Stock</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: counts.noStock > 0 ? "var(--neg)" : "var(--ink)" }}>{counts.noStock}</div>
          <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 2 }}>products</div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <div className="search" style={{ flex: "1 1 200px", maxWidth: 300 }}>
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
        <div style={{ display: "flex", gap: 4 }}>
          {filterButtons.map((f) => (
            <button
              key={f}
              className={`btn${urgencyFilter === f ? " btn-primary" : ""}`}
              style={{ fontSize: 11.5, padding: "4px 10px" }}
              onClick={() => setUrgencyFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div style={{ overflowX: "auto" }}>
          <table className="tx-table">
            <thead>
              <tr>
                <th style={{ width: 36 }}>#</th>
                <SortHeader k="name">Product</SortHeader>
                <SortHeader k="stock" align="right">Stock</SortHeader>
                <SortHeader k="salesCount" align="right">Sales</SortHeader>
                <SortHeader k="avgRating">Rating</SortHeader>
                <SortHeader k="negRatio">Sentiment</SortHeader>
                <SortHeader k="urgencyScore">Urgency</SortHeader>
              </tr>
            </thead>
            <tbody>
              {displayed.length === 0 && (
                <tr>
                  <td colSpan={7}><div className="empty">No products match filters.</div></td>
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
                  <td style={{ textAlign: "right" }}>
                    <StockBar stock={p.stock} />
                  </td>
                  <td className="mono" style={{ textAlign: "right" }}>{p.salesCount}</td>
                  <td>
                    <RatingStars rating={p.avgRating} />
                  </td>
                  <td>
                    {p.negRatio !== null ? (
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span
                          className="mono"
                          style={{
                            fontSize: 12,
                            minWidth: 32,
                            color: p.negRatio > 0.5 ? "var(--neg)" : p.negRatio > 0.25 ? "var(--warn)" : "var(--pos)",
                          }}
                        >
                          {(p.negRatio * 100).toFixed(0)}%
                        </span>
                        <div style={{ display: "flex", height: 4, width: 48, borderRadius: 2, overflow: "hidden", gap: "1px" }}>
                          {p.posCount > 0 && <div style={{ flex: p.posCount, background: "var(--pos)" }} />}
                          {p.neuCount > 0 && <div style={{ flex: p.neuCount, background: "var(--warn)" }} />}
                          {p.negCount > 0 && <div style={{ flex: p.negCount, background: "var(--neg)" }} />}
                        </div>
                        <span style={{ fontSize: 11, color: "var(--muted)" }}>neg</span>
                      </div>
                    ) : (
                      <span style={{ color: "var(--muted)", fontSize: 12 }}>—</span>
                    )}
                  </td>
                  <td>
                    <UrgencyBadge label={p.urgencyLabel} />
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
