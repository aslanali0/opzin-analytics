import React, { useEffect, useState } from "react";
import type { CurrencyCode, Sale, Sentiment } from "../../types";
import { I } from "../icons";
import { salesApi } from "../../api/sales.api";
import { fmtMoneyExact, fmtDateTime, initials, avatarColor } from "../../lib/format";

interface SaleDrawerProps {
  sale: Sale | null;
  onClose: () => void;
  currency: CurrencyCode;
  locale: string;
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "120px 1fr", gap: 14, alignItems: "center" }}>
      <div style={{ fontSize: 11.5, color: "var(--muted)", letterSpacing: "0.05em", textTransform: "uppercase" }}>{label}</div>
      <div style={{ fontSize: 13.5 }}>{value}</div>
    </div>
  );
}

export function SaleDrawer({ sale, onClose, currency, locale }: SaleDrawerProps) {
  const [sentiment, setSentiment] = useState<Sentiment | null>(null);

  useEffect(() => {
    if (!sale?.id || !sale.hasReview) { setSentiment(null); return; }
    salesApi.getSentimentsBySale(sale.id).then((results) => {
      setSentiment(results[0] ?? null);
    }).catch(() => setSentiment(null));
  }, [sale?.id, sale?.hasReview]);

  const tone = sentiment?.sentiment === "positive" ? "pos" : sentiment?.sentiment === "negative" ? "neg" : "warn";

  return (
    <>
      <div className={"drawer-scrim" + (sale ? " on" : "")} onClick={onClose} />
      <div className={"drawer" + (sale ? " on" : "")}>
        {sale && (
          <>
            <div className="drawer-head">
              <div>
                <div style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--muted)" }}>Sale</div>
                <div style={{ fontSize: 18, fontWeight: 600, marginTop: 2 }} className="mono">#{sale.id}</div>
              </div>
              <button className="btn btn-ghost" onClick={onClose}>{I.close}</button>
            </div>
            <div className="drawer-body">
              <div className="serif" style={{ fontSize: 44, fontWeight: 400, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
                {fmtMoneyExact(sale.totalAmount ?? 0, currency, locale)}
              </div>
              <div style={{ marginTop: 6, fontSize: 12.5, color: "var(--muted)" }}>
                {sale.createdAt ? fmtDateTime(sale.createdAt) : "—"}
              </div>

              <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 14 }}>
                <Row label="Customer" value={
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div className="tx-avatar" style={{ background: avatarColor(sale.customerName ?? "") }}>
                      {initials(sale.customerName ?? "?")}
                    </div>
                    <div>
                      <div style={{ fontWeight: 500 }}>{sale.customerName ?? "—"}</div>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>ID #{sale.customerId}</div>
                    </div>
                  </div>
                } />
                <Row label="Product" value={
                  <><strong style={{ fontWeight: 500 }}>{sale.productName}</strong>{" "}
                    <span style={{ color: "var(--muted)" }}>· {sale.category}</span></>
                } />
                <Row label="Product ID" value={<span className="mono" style={{ color: "var(--muted)" }}>#{sale.productId}</span>} />
                <Row label="Processed by" value={<span className="mono">@{sale.processedBy}</span>} />
              </div>

              {sale.hasReview && (
                <div style={{ marginTop: 24, paddingTop: 18, borderTop: "1px solid var(--line)" }}>
                  <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--muted)", marginBottom: 10 }}>Review</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    <span style={{ color: "var(--warn)", fontSize: 16 }}>{"★".repeat(sale.reviewRating ?? 0)}</span>
                    <span style={{ color: "var(--line-strong)", fontSize: 16 }}>{"★".repeat(5 - (sale.reviewRating ?? 0))}</span>
                    {sentiment && (
                      <span className={"badge " + tone} style={{ marginLeft: "auto" }}>
                        <span className="dot" />{sentiment.sentiment} · {(sentiment.confidence * 100).toFixed(0)}%
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 13.5, lineHeight: 1.55, color: "var(--ink-2)", padding: 12, background: "var(--surface-2)", borderRadius: 8 }}>
                    "{sale.reviewContent}"
                  </div>
                </div>
              )}

              {!sale.hasReview && sale.reviewToken && (
                <div style={{ marginTop: 24, paddingTop: 18, borderTop: "1px solid var(--line)" }}>
                  <div style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--muted)", marginBottom: 8 }}>Review link</div>
                  <div style={{ fontSize: 12, color: "var(--muted-2)", wordBreak: "break-all", fontFamily: "JetBrains Mono, monospace" }}>
                    /review?token={sale.reviewToken}&amp;&amp;saleId={sale.id}
                  </div>
                </div>
              )}

              <div style={{ display: "flex", gap: 8, marginTop: 22 }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={onClose}>{I.close} Close</button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
