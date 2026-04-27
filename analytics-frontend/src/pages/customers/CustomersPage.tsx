import { useEffect, useMemo, useState } from "react";
import { salesApi } from "../../api/sales.api";
import type { AdminCustomer } from "../../api/admin.api";
import type { CurrencyCode, Sale, Sentiment } from "../../types";
import { I } from "../../components/icons";
import { fmtMoney, fmtDate, initials, avatarColor } from "../../lib/format";

type EnrichedCustomer = AdminCustomer & {
  salesCount: number;
  totalRevenue: number;
  reviewCount: number;
  reviewRate: number;
  lastPurchase?: string;
  positive: number;
  negative: number;
  neutral: number;
  satisfactionRate: number | null;
};

type SortKey = "name" | "salesCount" | "totalRevenue" | "reviewRate" | "satisfactionRate" | "lastPurchase";
type SortDir = "asc" | "desc";

function SentimentBadge({ rate }: { rate: number | null }) {
  if (rate === null) return <span style={{ color: "var(--muted)", fontSize: 12 }}>—</span>;
  const cls = rate >= 70 ? "pos" : rate >= 40 ? "warn" : "neg";
  return <span className={`badge ${cls}`}><span className="dot" />{rate.toFixed(0)}%</span>;
}

function ReviewRateBadge({ rate, total }: { rate: number; total: number }) {
  if (total === 0) return <span style={{ color: "var(--muted)" }}>—</span>;
  const cls = rate >= 50 ? "pos" : rate >= 25 ? "warn" : "neg";
  return <span className={`badge ${cls}`}><span className="dot" />{rate.toFixed(0)}%</span>;
}

interface Props {
  currency: CurrencyCode;
  locale: string;
}

export function CustomersPage({ currency, locale }: Props) {
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [allSales, setAllSales] = useState<Sale[]>([]);
  const [allSentiments, setAllSentiments] = useState<Sentiment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("totalRevenue");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  useEffect(() => {
    Promise.all([
      salesApi.getCustomers(),
      salesApi.getAllSales(0, 1000),
      salesApi.getAllSentiments(),
    ])
      .then(([c, salesRes, sentiments]) => {
        setCustomers(c);
        setAllSales(salesRes.content);
        setAllSentiments(sentiments);
      })
      .finally(() => setLoading(false));
  }, []);

  const enriched = useMemo<EnrichedCustomer[]>(() => {
    return customers.map((c) => {
      const customerSales = allSales.filter((s) => s.customerId === c.id);
      const saleIds = new Set(customerSales.map((s) => Number(s.id)));
      const sentiments = allSentiments.filter((s) => saleIds.has(Number(s.saleId)));
      const reviewCount = customerSales.filter((s) => s.hasReview).length;
      const positive = sentiments.filter((s) => s.sentiment === "positive").length;
      const negative = sentiments.filter((s) => s.sentiment === "negative").length;
      const neutral = sentiments.filter((s) => s.sentiment === "neutral").length;
      const sorted = [...customerSales].sort(
        (a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
      );
      return {
        ...c,
        salesCount: customerSales.length,
        totalRevenue: customerSales.reduce((sum, s) => sum + (s.totalAmount ?? 0), 0),
        reviewCount,
        reviewRate: customerSales.length > 0 ? (reviewCount / customerSales.length) * 100 : 0,
        lastPurchase: sorted[0]?.createdAt,
        positive,
        negative,
        neutral,
        satisfactionRate: sentiments.length > 0 ? (positive * 100 + neutral * 50) / (sentiments.length * 100) * 100 : null,
      };
    });
  }, [customers, allSales, allSentiments]);

  const toggleSort = (k: SortKey) => {
    if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(k); setSortDir("desc"); }
  };

  const displayed = useMemo(() => {
    const q = search.toLowerCase();
    const out = enriched.filter(
      (c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
    );
    return out.sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortKey === "name") return a.name.localeCompare(b.name) * dir;
      if (sortKey === "salesCount") return (a.salesCount - b.salesCount) * dir;
      if (sortKey === "totalRevenue") return (a.totalRevenue - b.totalRevenue) * dir;
      if (sortKey === "reviewRate") return (a.reviewRate - b.reviewRate) * dir;
      if (sortKey === "satisfactionRate") return ((a.satisfactionRate ?? -1) - (b.satisfactionRate ?? -1)) * dir;
      if (sortKey === "lastPurchase") return (new Date(a.lastPurchase ?? 0).getTime() - new Date(b.lastPurchase ?? 0).getTime()) * dir;
      return 0;
    });
  }, [enriched, search, sortKey, sortDir]);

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
          <div className="page-title">Customers</div>
          <div className="page-sub">{enriched.length} active customers</div>
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <div className="search" style={{ maxWidth: 340 }}>
          <span style={{ display: "flex", width: 15, height: 15, color: "var(--muted)" }}>{I.search}</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email…"
          />
        </div>
      </div>

      <div className="card">
        <div style={{ overflowX: "auto" }}>
          <table className="tx-table">
            <thead>
              <tr>
                <SortHeader k="name">Customer</SortHeader>
                <SortHeader k="salesCount" align="right">Sales</SortHeader>
                <SortHeader k="totalRevenue" align="right">Revenue</SortHeader>
                <SortHeader k="reviewRate" align="right">Review Rate</SortHeader>
                <SortHeader k="satisfactionRate">Satisfaction</SortHeader>
                <SortHeader k="lastPurchase">Last Purchase</SortHeader>
              </tr>
            </thead>
            <tbody>
              {displayed.length === 0 && (
                <tr>
                  <td colSpan={6}><div className="empty">No customers found.</div></td>
                </tr>
              )}
              {displayed.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="tx-customer">
                      <div className="tx-avatar" style={{ background: avatarColor(c.name) }}>
                        {initials(c.name)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 500 }}>{c.name}</div>
                        <div style={{ fontSize: 12, color: "var(--muted)" }}>{c.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="mono" style={{ textAlign: "right" }}>{c.salesCount}</td>
                  <td className="amount" style={{ textAlign: "right" }}>
                    {fmtMoney(c.totalRevenue, currency, locale)}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <ReviewRateBadge rate={c.reviewRate} total={c.salesCount} />
                  </td>
                  <td>
                    {c.salesCount > 0 ? (
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <SentimentBadge rate={c.satisfactionRate} />
                        {c.satisfactionRate !== null && (
                          <div style={{ display: "flex", height: 4, width: 56, borderRadius: 2, overflow: "hidden", gap: "1px" }}>
                            {c.positive > 0 && <div style={{ flex: c.positive, background: "var(--pos)" }} />}
                            {c.neutral > 0 && <div style={{ flex: c.neutral, background: "var(--warn)" }} />}
                            {c.negative > 0 && <div style={{ flex: c.negative, background: "var(--neg)" }} />}
                          </div>
                        )}
                      </div>
                    ) : (
                      <span style={{ color: "var(--muted)" }}>—</span>
                    )}
                  </td>
                  <td style={{ color: "var(--muted)" }}>
                    {c.lastPurchase ? fmtDate(c.lastPurchase) : "—"}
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
