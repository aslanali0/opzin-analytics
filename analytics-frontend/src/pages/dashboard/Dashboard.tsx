import { useEffect, useMemo, useState } from "react";
import type { CurrencyCode, Sale, SalesStats } from "../../types";
import { I } from "../../components/icons";
import { Sparkline, RevenueChart } from "../../components/sale/charts";
import { salesApi } from "../../api/sales.api";
import { fmtMoney, fmtMoneyExact, fmtNum, fmtDate, initials, avatarColor } from "../../lib/format";

interface DashboardProps {
  currency: CurrencyCode;
  locale: string;
  openTx: (s: Sale) => void;
  openNewSale: () => void;
}

export function Dashboard({ currency, locale, openTx, openNewSale }: DashboardProps) {
  const [range, setRange] = useState<"7D" | "30D">("30D");

  const [stats, setStats] = useState<SalesStats | null>(null);
  const [allSales, setAllSales] = useState<Sale[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoadingStats(true);
      try {
        const [s, bulk] = await Promise.all([
          salesApi.getStats(),
          salesApi.getAllSales(0, 200),
        ]);
        setStats(s);
        setAllSales(bulk.content);
        setTotalElements(bulk.totalElements);
      } finally {
        setLoadingStats(false);
      }
    };
    load();
  }, []);

  const revSeries = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of allSales) {
      if (!s.createdAt) continue;
      const date = s.createdAt.slice(0, 10);
      map.set(date, (map.get(date) ?? 0) + (s.totalAmount ?? 0));
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, total]) => ({ date: new Date(date + "T12:00:00"), total }));
  }, [allSales]);

  const series = range === "7D" ? revSeries.slice(-7) : revSeries;
  const sparkValues = stats?.last7Days.map((d) => d.total) ?? [];
  const recentSales = allSales.slice(0, 5);

  const reviewedCount = allSales.filter((s) => s.hasReview).length;
  const reviewRate = reviewedCount / Math.max(1, stats?.totalSales ?? 1);

  const topProducts = useMemo(() => {
    const map = new Map<number, { id: number; name: string; category: string; total: number; count: number }>();
    for (const s of allSales) {
      if (!s.productId) continue;
      const cur = map.get(s.productId) ?? { id: s.productId, name: s.productName ?? "", category: s.category ?? "", total: 0, count: 0 };
      cur.total += s.totalAmount ?? 0;
      cur.count += 1;
      map.set(s.productId, cur);
    }
    const arr = [...map.values()].sort((a, b) => b.total - a.total).slice(0, 6);
    const max = arr[0]?.total || 1;
    return arr.map((p) => ({ ...p, pct: p.total / max }));
  }, [allSales]);

  const ratingDots = (r?: number) => (
    <span style={{ letterSpacing: 1, color: "var(--warn)", fontSize: 12 }}>
      {"★".repeat(r ?? 0)}<span style={{ color: "var(--line-strong)" }}>{"★".repeat(5 - (r ?? 0))}</span>
    </span>
  );

  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Sales overview</div>
          <div className="page-sub">{today}</div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div className="seg">
            {(["7D", "30D"] as const).map((r) => (
              <button key={r} className={range === r ? "on" : ""} onClick={() => setRange(r)}>{r}</button>
            ))}
          </div>
          <button className="btn btn-primary" onClick={openNewSale}>{I.plus}<span>New sale</span></button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi kpi-hero">
          <div className="kpi-label"><span className="kpi-dot" /> Total revenue · All time</div>
          <div className="kpi-value">
            <span className="currency">
              {currency === "USD" ? "$" : currency === "EUR" ? "€" : currency === "GBP" ? "£" : currency === "JPY" ? "¥" : "$"}
            </span>
            {loadingStats ? "—" : stats
              ? (stats.totalAmount >= 1000
                ? new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(stats.totalAmount)
                : stats.totalAmount.toFixed(2))
              : "0"}
          </div>
          <div className="kpi-meta">
            {sparkValues.length > 0 && (
              <span style={{ marginLeft: "auto" }}>
                <Sparkline values={sparkValues} width={140} height={36} />
              </span>
            )}
          </div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Total sales</div>
          <div className="kpi-value">{loadingStats ? "—" : fmtNum(stats?.totalSales ?? 0, locale)}</div>
          <div className="kpi-meta"><span>{totalElements} transactions</span></div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Avg. sale</div>
          <div className="kpi-value">{loadingStats ? "—" : fmtMoney(stats?.avgAmount ?? 0, currency, locale)}</div>
          <div className="kpi-meta"><span>per transaction</span></div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Review rate</div>
          <div className="kpi-value">{loadingStats ? "—" : `${(reviewRate * 100).toFixed(1)}%`}</div>
          <div className="kpi-meta"><span>{reviewedCount} reviewed</span></div>
        </div>
      </div>

      <div className="row-2">
        <div className="card">
          <div className="card-head">
            <div className="card-title">
              Revenue<span className="card-title-meta">· {range === "7D" ? "Last 7 days" : `Last ${series.length} days`}</span>
            </div>
            <div className="legend">
              <div className="legend-item">
                <span className="legend-swatch" style={{ background: "var(--pos)" }} />Daily total
              </div>
            </div>
          </div>
          <div className="card-body">
            {series.length > 0 ? (
              <RevenueChart series={series} currency={currency} locale={locale} height={260} />
            ) : (
              <div className="empty">{loadingStats ? <div className="spinner" style={{ margin: "0 auto" }} /> : "No revenue data yet."}</div>
            )}
          </div>
        </div>
        <div className="card">
          <div className="card-head">
            <div className="card-title">Top products</div>
            <span className="card-title-meta">By revenue</span>
          </div>
          <div className="card-body" style={{ paddingTop: 6 }}>
            {topProducts.length === 0 ? (
              <div className="empty">{loadingStats ? <div className="spinner" style={{ margin: "0 auto" }} /> : "No data yet."}</div>
            ) : topProducts.map((p, i) => (
              <div className="top-item" key={p.id}>
                <div className="top-rank">0{i + 1}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="top-name" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
                  <div className="top-sub">{p.category} · {p.count} sales</div>
                  <div className="progress"><div style={{ width: `${p.pct * 100}%` }} /></div>
                </div>
                <div className="top-amt">{fmtMoney(p.total, currency, locale)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-head">
          <div className="card-title">Recent sales <span className="card-title-meta">· {totalElements} total</span></div>
        </div>
        <div style={{ overflowX: "auto" }}>
          {loadingStats ? (
            <div className="empty"><div className="spinner" style={{ margin: "0 auto" }} /></div>
          ) : recentSales.length === 0 ? (
            <div className="empty">No sales yet.</div>
          ) : (
            <table className="tx-table">
              <thead>
                <tr>
                  <th>Sale</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Date</th>
                  <th>Review</th>
                  <th style={{ textAlign: "right" }}>Amount</th>
                  <th style={{ width: 32 }}></th>
                </tr>
              </thead>
              <tbody>
                {recentSales.map((s) => (
                  <tr key={s.id} className="row" onClick={() => openTx(s)}>
                    <td className="tx-id">#{s.id}</td>
                    <td>
                      <div className="tx-customer">
                        <div className="tx-avatar" style={{ background: avatarColor(s.customerName ?? "") }}>
                          {initials(s.customerName ?? "?")}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 500 }}>{s.customerName ?? "—"}</div>
                          <div style={{ fontSize: 11.5, color: "var(--muted)" }}>ID #{s.customerId}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: "var(--ink-2)" }}>
                      <div>{s.productName ?? "—"}</div>
                      <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{s.category}</div>
                    </td>
                    <td style={{ color: "var(--muted)" }}>{s.createdAt ? fmtDate(s.createdAt) : "—"}</td>
                    <td>{s.hasReview ? ratingDots(s.reviewRating) : <span style={{ color: "var(--muted-2)", fontSize: 12 }}>—</span>}</td>
                    <td className="amount" style={{ textAlign: "right" }}>{fmtMoneyExact(s.totalAmount ?? 0, currency, locale)}</td>
                    <td style={{ color: "var(--muted)" }}>{I.arrowRight}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
