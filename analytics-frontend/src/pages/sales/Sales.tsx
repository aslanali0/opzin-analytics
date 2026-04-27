import React, { useEffect, useMemo, useState } from "react";
import type { CurrencyCode, Sale } from "../../types";
import { I } from "../../components/icons";
import { salesApi } from "../../api/sales.api";
import { fmtMoneyExact, fmtDate, initials, avatarColor } from "../../lib/format";

type SortKey = "createdAt" | "totalAmount" | "customerName" | "productName" | "id";
type SortDir = "asc" | "desc";
type ReviewFilter = "all" | "with" | "without";

interface SalesProps {
  currency: CurrencyCode;
  locale: string;
  openTx: (s: Sale) => void;
  openNewSale: () => void;
}

const PAGE_SIZE = 10;

export function Sales({ currency, locale, openTx, openNewSale }: SalesProps) {
  const [query, setQuery] = useState("");
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(0);

  const [sales, setSales] = useState<Sale[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const result = await salesApi.getAllSales(page, PAGE_SIZE, query);
        setSales(result.content);
        setTotalPages(result.totalPages);
        setTotalElements(result.totalElements);
      } finally {
        setLoading(false);
      }
    };
    const id = setTimeout(load, query ? 300 : 0);
    return () => clearTimeout(id);
  }, [page, query]);

  const filtered = useMemo(() => {
    let out = sales;
    if (reviewFilter === "with") out = out.filter((s) => s.hasReview);
    if (reviewFilter === "without") out = out.filter((s) => !s.hasReview);
    return [...out].sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortKey === "totalAmount") return ((a.totalAmount ?? 0) - (b.totalAmount ?? 0)) * dir;
      if (sortKey === "customerName") return (a.customerName ?? "").localeCompare(b.customerName ?? "") * dir;
      if (sortKey === "productName") return (a.productName ?? "").localeCompare(b.productName ?? "") * dir;
      if (sortKey === "createdAt") return (new Date(a.createdAt ?? 0).getTime() - new Date(b.createdAt ?? 0).getTime()) * dir;
      if (sortKey === "id") return ((a.id ?? 0) - (b.id ?? 0)) * dir;
      return 0;
    });
  }, [sales, reviewFilter, sortKey, sortDir]);

  const toggleSort = (k: SortKey) => {
    if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(k); setSortDir(k === "createdAt" || k === "totalAmount" ? "desc" : "asc"); }
  };

  const SortHeader = ({ k, children, align }: { k: SortKey; children: React.ReactNode; align?: "left" | "right" }) => (
    <th onClick={() => toggleSort(k)} className={sortKey === k ? "sorted" : ""} style={{ textAlign: align ?? "left" }}>
      {children}<span className="sort-ind">{sortKey === k ? (sortDir === "asc" ? "▲" : "▼") : "▲▼"}</span>
    </th>
  );

  const ratingDots = (r?: number) => (
    <span style={{ letterSpacing: 1, color: "var(--warn)", fontSize: 12 }}>
      {"★".repeat(r ?? 0)}<span style={{ color: "var(--line-strong)" }}>{"★".repeat(5 - (r ?? 0))}</span>
    </span>
  );

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="page-title">Sales</div>
          <div className="page-sub">{totalElements} transactions total</div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button className="btn btn-primary" onClick={openNewSale}>{I.plus}<span>New sale</span></button>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <div className="seg">
              {([{ k: "all", l: "All" }, { k: "with", l: "With review" }, { k: "without", l: "No review" }] as const).map((s) => (
                <button key={s.k} className={reviewFilter === s.k ? "on" : ""} onClick={() => { setReviewFilter(s.k); setPage(0); }}>{s.l}</button>
              ))}
            </div>
          </div>
          <div className="search" style={{ width: 280 }}>
            {I.search}
            <input
              placeholder="Search by customer name…"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(0); }}
            />
          </div>
        </div>
        <div style={{ overflowX: "auto" }}>
          {loading ? (
            <div className="empty"><div className="spinner" style={{ margin: "0 auto" }} /></div>
          ) : (
            <table className="tx-table">
              <thead>
                <tr>
                  <SortHeader k="id">Sale</SortHeader>
                  <SortHeader k="customerName">Customer</SortHeader>
                  <SortHeader k="productName">Product</SortHeader>
                  <th>Staff</th>
                  <SortHeader k="createdAt">Date</SortHeader>
                  <th>Review</th>
                  <SortHeader k="totalAmount" align="right">Amount</SortHeader>
                  <th style={{ width: 32 }}></th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={8} className="empty">No sales match your filters.</td></tr>
                )}
                {filtered.map((s) => (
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
                    <td style={{ color: "var(--muted)" }}>@{s.processedBy ?? "—"}</td>
                    <td style={{ color: "var(--muted)" }}>{s.createdAt ? fmtDate(s.createdAt) : "—"}</td>
                    <td>
                      {s.hasReview
                        ? ratingDots(s.reviewRating)
                        : <span style={{ color: "var(--muted-2)", fontSize: 12 }}>—</span>}
                    </td>
                    <td className="amount" style={{ textAlign: "right" }}>{fmtMoneyExact(s.totalAmount ?? 0, currency, locale)}</td>
                    <td style={{ color: "var(--muted)" }}>{I.arrowRight}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {totalPages > 1 && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 18px", borderTop: "1px solid var(--line)", fontSize: 12 }}>
            <span style={{ color: "var(--muted)" }}>
              Page {page + 1} of {totalPages} · {totalElements} total
            </span>
            <div style={{ display: "flex", gap: 6 }}>
              <button className="btn" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}>{I.arrowLeft}</button>
              <button className="btn" onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page === totalPages - 1}>{I.arrowRight}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
