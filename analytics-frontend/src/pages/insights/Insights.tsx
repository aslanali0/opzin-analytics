import { useEffect, useMemo, useState } from "react";
import type { CurrencyCode, Sale, Sentiment, Product } from "../../types";
import type { AdminCustomer } from "../../types";
import { Heatmap, Donut } from "../../components/sale/charts";
import { salesApi } from "../../api/sales.api";
import { adminApi } from "../../api/admin.api";
import { fmtMoney, fmtNum, fmtDate } from "../../lib/format";

interface InsightsProps { currency: CurrencyCode; locale: string; }

export function Insights({ currency, locale }: InsightsProps) {
  const [sentiments, setSentiments] = useState<Sentiment[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [sents, allSales, prods] = await Promise.all([
          salesApi.getAllSentiments(),
          salesApi.getAllSales(0, 1000),
          salesApi.getProducts(),
        ]);
        setSentiments(sents);
        setSales(allSales.content);
        setProducts(prods);
        adminApi.getCustomers().then(setCustomers).catch(() => {});
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const sentCounts = useMemo(() =>
    sentiments.reduce(
      (acc, s) => ({ ...acc, [s.sentiment]: (acc[s.sentiment] ?? 0) + 1 }),
      { positive: 0, neutral: 0, negative: 0 } as Record<"positive" | "neutral" | "negative", number>,
    ), [sentiments]);

  const sentTotal = sentiments.length || 1;
  const avgConfidence = sentiments.length ? sentiments.reduce((s, x) => s + x.confidence, 0) / sentiments.length : 0;
  const reviewed = useMemo(() => sales.filter((s) => s.hasReview), [sales]);
  const avgRating = reviewed.length ? reviewed.reduce((s, x) => s + (x.reviewRating ?? 0), 0) / reviewed.length : 0;
  const lowStock = products.filter((p) => p.stock < 30).length;
  const activeCustomers = customers.filter((c) => c.isActive !== false).length;

  const heatmap = useMemo(() => {
    const grid: number[][] = Array.from({ length: 7 }, () => Array(24).fill(0));
    for (const s of sales) {
      if (!s.createdAt) continue;
      const d = new Date(s.createdAt);
      const dow = (d.getDay() + 6) % 7;
      const hour = d.getHours();
      grid[dow][hour] += 1;
    }
    return grid;
  }, [sales]);

  const categorySplit = useMemo(() => {
    const map = new Map<string, number>();
    let total = 0;
    for (const s of sales) {
      const k = s.category ?? "Uncategorized";
      map.set(k, (map.get(k) ?? 0) + (s.totalAmount ?? 0));
      total += s.totalAmount ?? 0;
    }
    return [...map.entries()]
      .map(([name, amount]) => ({ name, amount: +amount.toFixed(2), pct: total > 0 ? amount / total : 0 }))
      .sort((a, b) => b.amount - a.amount);
  }, [sales]);

  const tiles = [
    { label: "Active customers", value: customers.length ? fmtNum(activeCustomers, locale) : "—", delta: "" },
    { label: "Avg. review rating", value: reviewed.length ? avgRating.toFixed(2) + " / 5" : "—", delta: "" },
    { label: "Sentiment confidence", value: sentiments.length ? (avgConfidence * 100).toFixed(0) + "%" : "—", delta: "" },
    { label: "Low-stock products", value: fmtNum(lowStock, locale), delta: lowStock > 3 ? "needs review" : "ok", neg: lowStock > 3 },
  ];

  if (loading) {
    return (
      <div>
        <div className="page-head">
          <div><div className="page-title">Insights</div><div className="page-sub">Reviews, sentiment, and category breakdowns</div></div>
        </div>
        <div className="empty"><div className="spinner" style={{ margin: "0 auto" }} /></div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Insights</div>
          <div className="page-sub">Reviews, sentiment, and category breakdowns</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 20 }}>
        {tiles.map((t, i) => (
          <div className="stat-tile" key={i}>
            <div className="stat-tile-label">{t.label}</div>
            <div className="stat-tile-value">{t.value}</div>
            {t.delta && (
              <div style={{ fontSize: 12, color: (t as any).neg ? "var(--neg)" : "var(--pos)", marginTop: 4 }}>{t.delta}</div>
            )}
          </div>
        ))}
      </div>

      <div className="row-2">
        <div className="card">
          <div className="card-head">
            <div className="card-title">Sales heatmap <span className="card-title-meta">· hour × day-of-week</span></div>
          </div>
          <div className="card-body"><Heatmap data={heatmap} /></div>
        </div>
        <div className="card">
          <div className="card-head">
            <div className="card-title">Categories</div>
            <span className="card-title-meta">Revenue mix</span>
          </div>
          <div className="card-body">
            {categorySplit.length === 0 ? (
              <div className="empty">No data yet.</div>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <Donut items={categorySplit} size={132} />
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                  {categorySplit.slice(0, 6).map((c, i) => {
                    const palette = ["var(--accent-2)", "var(--ink-2)", "var(--warn)", "var(--muted)", "var(--line-strong)", "var(--neg)"];
                    return (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                        <span style={{ width: 9, height: 9, background: palette[i % palette.length], borderRadius: 2, flexShrink: 0 }} />
                        <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</span>
                        <span style={{ color: "var(--muted)" }}>{(c.pct * 100).toFixed(0)}%</span>
                        <span style={{ width: 84, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{fmtMoney(c.amount, currency, locale)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-head">
          <div className="card-title">Sentiment analysis <span className="card-title-meta">· {sentiments.length} reviews{sentiments[0]?.model ? ` · model ${sentiments[0].model}` : ""}</span></div>
        </div>
        <div className="card-body">
          {sentiments.length === 0 ? (
            <div className="empty">No sentiment data yet.</div>
          ) : (
            <>
              <div style={{ display: "flex", height: 14, borderRadius: 6, overflow: "hidden", marginBottom: 16, border: "1px solid var(--line)" }}>
                <div style={{ width: `${(sentCounts.positive / sentTotal) * 100}%`, background: "var(--pos)" }} />
                <div style={{ width: `${(sentCounts.neutral / sentTotal) * 100}%`, background: "var(--muted)" }} />
                <div style={{ width: `${(sentCounts.negative / sentTotal) * 100}%`, background: "var(--neg)" }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
                {([
                  { k: "positive" as const, color: "var(--pos)",   label: "Positive" },
                  { k: "neutral"  as const, color: "var(--muted)", label: "Neutral"  },
                  { k: "negative" as const, color: "var(--neg)",   label: "Negative" },
                ]).map((s) => (
                  <div key={s.k} style={{ padding: "12px 14px", border: "1px solid var(--line)", borderRadius: 10, background: "var(--surface)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ width: 8, height: 8, borderRadius: "50%", background: s.color }} />
                      <span style={{ fontSize: 12, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.08em" }}>{s.label}</span>
                    </div>
                    <div style={{ fontSize: 26, fontWeight: 500, marginTop: 4, fontVariantNumeric: "tabular-nums" }}>{sentCounts[s.k]}</div>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>{((sentCounts[s.k] / sentTotal) * 100).toFixed(0)}% of reviews</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-head">
          <div className="card-title">Recent reviews</div>
          <span className="card-title-meta">{reviewed.length} total</span>
        </div>
        <div style={{ overflowX: "auto" }}>
          {reviewed.length === 0 ? (
            <div className="empty">No reviews yet.</div>
          ) : (
            <table className="tx-table">
              <thead>
                <tr><th>Sale</th><th>Product</th><th>Customer</th><th>Rating</th><th>Sentiment</th><th>Review</th><th>Date</th></tr>
              </thead>
              <tbody>
                {reviewed.slice(0, 10).map((s) => {
                  const sent = sentiments.find((x) => x.saleId === s.id);
                  const tone = sent?.sentiment === "positive" ? "pos" : sent?.sentiment === "negative" ? "neg" : "warn";
                  return (
                    <tr key={s.id}>
                      <td className="tx-id">#{s.id}</td>
                      <td>{s.productName}</td>
                      <td>{s.customerName}</td>
                      <td>
                        <span style={{ color: "var(--warn)" }}>{"★".repeat(s.reviewRating ?? 0)}</span>
                        <span style={{ color: "var(--line-strong)" }}>{"★".repeat(5 - (s.reviewRating ?? 0))}</span>
                      </td>
                      <td>
                        {sent ? (
                          <span className={"badge " + tone}><span className="dot" />{sent.sentiment} · {(sent.confidence * 100).toFixed(0)}%</span>
                        ) : "—"}
                      </td>
                      <td style={{ color: "var(--ink-2)", maxWidth: 300, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {s.reviewContent}
                      </td>
                      <td style={{ color: "var(--muted)" }}>{s.reviewCreatedAt ? fmtDate(s.reviewCreatedAt) : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
