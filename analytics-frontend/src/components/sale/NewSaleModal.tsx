import React, { useEffect, useMemo, useRef, useState } from "react";
import type { CurrencyCode, SaleRequest, Product } from "../../types";
import type { AdminCustomer } from "../../types";
import { I } from "../icons";
import { salesApi } from "../../api/sales.api";
import { adminApi } from "../../api/admin.api";
import { fmtMoneyExact } from "../../lib/format";

interface NewSaleModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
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

interface ComboboxProps<T> {
  items: T[];
  value: T | undefined;
  onChange: (item: T) => void;
  getLabel: (item: T) => string;
  getSub?: (item: T) => string;
  placeholder?: string;
}

function Combobox<T>({ items, value, onChange, getLabel, getSub, placeholder }: ComboboxProps<T>) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [highlighted, setHighlighted] = useState(0);

  const filtered = useMemo(() => {
    if (!query) return items;
    const q = query.toLowerCase();
    return items.filter((item) => getLabel(item).toLowerCase().includes(q) || getSub?.(item).toLowerCase().includes(q));
  }, [items, query, getLabel, getSub]);

  useEffect(() => { setHighlighted(0); }, [filtered]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const select = (item: T) => {
    onChange(item);
    setQuery("");
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setHighlighted((h) => Math.min(h + 1, filtered.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHighlighted((h) => Math.max(h - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); if (filtered[highlighted]) select(filtered[highlighted]); }
    else if (e.key === "Escape") { setOpen(false); setQuery(""); }
  };

  const displayValue = open ? query : (value ? getLabel(value) : "");

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <input
        className="combobox-input"
        value={displayValue}
        placeholder={open ? "Type to search…" : (placeholder ?? "Select…")}
        onFocus={() => setOpen(true)}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onKeyDown={onKeyDown}
        autoComplete="off"
      />
      {open && filtered.length > 0 && (
        <div className="combobox-list">
          {filtered.map((item, i) => (
            <div
              key={i}
              className={"combobox-item" + (i === highlighted ? " on" : "")}
              onMouseDown={(e) => { e.preventDefault(); select(item); }}
              onMouseEnter={() => setHighlighted(i)}
            >
              <span className="combobox-item-label">{getLabel(item)}</span>
              {getSub && <span className="combobox-item-sub">{getSub(item)}</span>}
            </div>
          ))}
        </div>
      )}
      {open && filtered.length === 0 && (
        <div className="combobox-list">
          <div className="combobox-item" style={{ color: "var(--muted)", pointerEvents: "none" }}>No results</div>
        </div>
      )}
    </div>
  );
}

export function NewSaleModal({ open, onClose, onSuccess, currency, locale }: NewSaleModalProps) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<SaleRequest>({ productId: undefined, customerId: undefined, quantity: 1 });
  const [err, setErr] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    if (!open) return;
    setStep(1);
    setErr({});
    setForm({ productId: undefined, customerId: undefined, quantity: 1 });

    setLoadingData(true);
    Promise.all([
      salesApi.getProducts(),
      adminApi.getCustomers().catch(() => [] as AdminCustomer[]),
    ]).then(([prods, custs]) => {
      setProducts(prods);
      setCustomers(custs);
      setForm((f) => ({ ...f, productId: prods[0]?.id, customerId: custs[0]?.id }));
    }).finally(() => setLoadingData(false));
  }, [open]);

  const product = useMemo(() => products.find((p) => p.id === form.productId), [form.productId, products]);
  const customer = useMemo(() => customers.find((c) => c.id === form.customerId), [form.customerId, customers]);
  const total = (product?.pricePerUnit ?? 0) * (form.quantity ?? 0);

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.productId) e.productId = "Select a product";
    if (!form.customerId) e.customerId = "Select a customer";
    if (!form.quantity || form.quantity <= 0) e.quantity = "Quantity must be > 0";
    if (product && (form.quantity ?? 0) > product.stock) e.quantity = `Only ${product.stock} in stock`;
    setErr(e);
    return Object.keys(e).length === 0;
  };

  const next = () => { if (validate()) setStep(2); };

  const submit = async () => {
    setSubmitting(true);
    try {
      await salesApi.createSale(form);
      setStep(3);
    } catch {
      setErr({ submit: "Failed to create sale. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={"modal-scrim" + (open ? " on" : "")} onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--muted)" }}>
              Step {step} of 3
            </div>
            <div style={{ fontSize: 17, fontWeight: 600, marginTop: 2 }}>
              {step === 1 ? "New sale" : step === 2 ? "Review" : "Sale recorded"}
            </div>
          </div>
          <button className="btn btn-ghost" onClick={onClose}>{I.close}</button>
        </div>

        <div className="modal-body">
          {step === 1 && (
            <>
              {loadingData ? (
                <div className="empty"><div className="spinner" style={{ margin: "0 auto" }} /></div>
              ) : (
                <>
                  <div className="field">
                    <label>Customer</label>
                    <Combobox
                      items={customers}
                      value={customer}
                      onChange={(c) => setForm({ ...form, customerId: c.id })}
                      getLabel={(c) => c.name}
                      getSub={(c) => c.email}
                      placeholder="Search customer…"
                    />
                    {err.customerId && <div className="err">{err.customerId}</div>}
                  </div>
                  <div className="field">
                    <label>Product</label>
                    <Combobox
                      items={products}
                      value={product}
                      onChange={(p) => setForm({ ...form, productId: p.id })}
                      getLabel={(p) => p.name}
                      getSub={(p) => `${p.category} · stock ${p.stock} · ${fmtMoneyExact(p.pricePerUnit, currency, locale)}`}
                      placeholder="Search product…"
                    />
                    {err.productId && <div className="err">{err.productId}</div>}
                  </div>
                  <div className="field-row">
                    <div className="field">
                      <label>Quantity</label>
                      <input
                        type="number"
                        min={1}
                        value={form.quantity ?? 1}
                        onChange={(e) => setForm({ ...form, quantity: +e.target.value })}
                      />
                      {err.quantity && <div className="err">{err.quantity}</div>}
                    </div>
                    <div className="field">
                      <label>Total</label>
                      <input value={fmtMoneyExact(total, currency, locale)} readOnly />
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {step === 2 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <Row label="Customer" value={
                <><strong>{customer?.name ?? `ID #${form.customerId}`}</strong>
                  {customer && <span style={{ color: "var(--muted)" }}> · {customer.email}</span>}</>
              } />
              <Row label="Product" value={
                <>{product?.name} <span style={{ color: "var(--muted)" }}>· {product?.category}</span></>
              } />
              <Row label="Quantity" value={<>{form.quantity} × {fmtMoneyExact(product?.pricePerUnit ?? 0, currency, locale)}</>} />
              <Row label="Total" value={<span className="amount" style={{ fontSize: 18 }}>{fmtMoneyExact(total, currency, locale)}</span>} />
              {err.submit && <div className="err">{err.submit}</div>}
            </div>
          )}

          {step === 3 && (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div style={{ width: 48, height: 48, borderRadius: "50%", background: "color-mix(in oklab, var(--pos) 18%, transparent)", color: "var(--pos)", display: "grid", placeItems: "center", margin: "0 auto 14px" }}>
                {I.check}
              </div>
              <div style={{ fontSize: 18, fontWeight: 600 }}>Sale recorded</div>
              <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 6 }}>
                {fmtMoneyExact(total, currency, locale)}{customer ? ` · ${customer.name}` : ""}
              </div>
            </div>
          )}
        </div>

        <div className="modal-foot">
          {step === 1 && (
            <>
              <button className="btn" onClick={onClose}>Cancel</button>
              <button className="btn btn-primary" onClick={next} disabled={loadingData}>
                Continue {I.arrowRight}
              </button>
            </>
          )}
          {step === 2 && (
            <>
              <button className="btn" onClick={() => setStep(1)}>{I.arrowLeft} Back</button>
              <button className="btn btn-primary" onClick={submit} disabled={submitting}>
                {submitting ? "Processing…" : "Confirm sale"}
              </button>
            </>
          )}
          {step === 3 && (
            <button className="btn btn-primary" onClick={onSuccess} style={{ marginLeft: "auto" }}>Done</button>
          )}
        </div>
      </div>
    </div>
  );
}
