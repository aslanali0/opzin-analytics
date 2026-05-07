import { useEffect, useMemo, useState } from "react";
import { I } from "../../components/icons";
import { adminApi, type AdminCustomer, type AdminProduct, type AdminUser } from "../../api/admin.api";
import { salesApi } from "../../api/sales.api";
import { useAuth } from "../../features/auth/AuthContext";
import { fmtMoneyExact, fmtDate, initials, avatarColor } from "../../lib/format";
import type { Sale, Sentiment } from "../../types";

type AdminTab = "customers" | "products" | "users";
type SortDir = "asc" | "desc";

function useSort<K extends string>(defaultKey: K, defaultDir: SortDir = "asc") {
  const [sortKey, setSortKey] = useState<K>(defaultKey);
  const [sortDir, setSortDir] = useState<SortDir>(defaultDir);
  const toggle = (k: K) => {
    if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(k); setSortDir("asc"); }
  };
  return { sortKey, sortDir, toggle };
}

function SortTh({ active, dir, onClick, children, align }: {
  active: boolean; dir: SortDir; onClick: () => void;
  children: React.ReactNode; align?: "right";
}) {
  return (
    <th
      onClick={onClick}
      className={active ? "sorted" : ""}
      style={{ textAlign: align ?? "left", cursor: "pointer", userSelect: "none" }}
    >
      {children}
      <span className="sort-ind">{active ? (dir === "asc" ? "▲" : "▼") : "▲▼"}</span>
    </th>
  );
}

// ── Customers ────────────────────────────────────────────────────────────────

type CustSort = "name" | "email" | "status" | "createdAt";

function CustomersPanel() {
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<AdminCustomer | null>(null);
  const [form, setForm] = useState({ name: "", email: "" });
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const { sortKey, sortDir, toggle } = useSort<CustSort>("name");

  useEffect(() => {
    adminApi.getCustomers().then(setCustomers).finally(() => setLoading(false));
  }, []);

  const displayed = useMemo(() => {
    const q = search.toLowerCase();
    const out = customers.filter(
      (c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
    );
    return out.sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortKey === "name") return a.name.localeCompare(b.name) * dir;
      if (sortKey === "email") return a.email.localeCompare(b.email) * dir;
      if (sortKey === "status") return ((a.isActive ? 1 : 0) - (b.isActive ? 1 : 0)) * dir;
      if (sortKey === "createdAt") return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * dir;
      return 0;
    });
  }, [customers, search, sortKey, sortDir]);

  const openAdd = () => { setEditing(null); setForm({ name: "", email: "" }); setShowAdd(true); };
  const openEdit = (c: AdminCustomer) => { setEditing(c); setForm({ name: c.name, email: c.email }); setShowAdd(true); };

  const handleSubmit = async () => {
    if (!form.name || !form.email) return;
    setSaving(true);
    try {
      if (editing) {
        const updated = await adminApi.updateCustomer(editing.id, form.name, form.email);
        setCustomers((prev) => prev.map((c) => (c.id === editing.id ? { ...c, ...updated } : c)));
      } else {
        const created = await adminApi.createCustomer(form.name, form.email);
        setCustomers((prev) => [...prev, created]);
      }
      setShowAdd(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (id: number) => {
    await adminApi.deactivateCustomer(id);
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  };

  if (loading) return <div className="empty"><div className="spinner" style={{ margin: "0 auto" }} /></div>;

  const Th = ({ k, children, align }: { k: CustSort; children: React.ReactNode; align?: "right" }) => (
    <SortTh active={sortKey === k} dir={sortDir} onClick={() => toggle(k)} align={align}>{children}</SortTh>
  );

  return (
    <div>
      <div style={{ padding: "14px 18px", display: "flex", gap: 10, alignItems: "center" }}>
        <div className="search" style={{ flex: 1 }}>
          <span style={{ display: "flex", width: 15, height: 15, color: "var(--muted)" }}>{I.search}</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email…" />
        </div>
        <button className="btn btn-primary" onClick={openAdd}>{I.plus}<span>Add Customer</span></button>
      </div>

      {showAdd && (
        <div style={{ margin: "0 18px 16px", padding: 16, border: "1px solid var(--line)", borderRadius: "var(--radius)", background: "var(--surface-2)" }}>
          <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 12 }}>{editing ? "Edit Customer" : "New Customer"}</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="field">
              <label>Name</label>
              <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Full name" />
            </div>
            <div className="field">
              <label>Email</label>
              <input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="email@example.com" />
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 12 }}>
            <button className="btn btn-ghost" onClick={() => setShowAdd(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>{saving ? "Saving…" : "Save"}</button>
          </div>
        </div>
      )}

      <div style={{ overflowX: "auto" }}>
        <table className="tx-table">
          <thead>
            <tr>
              <Th k="name">Name</Th>
              <Th k="email">Email</Th>
              <Th k="status">Status</Th>
              <Th k="createdAt">Joined</Th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {displayed.length === 0 && <tr><td colSpan={5}><div className="empty">No customers found.</div></td></tr>}
            {displayed.map((c) => (
              <tr key={c.id}>
                <td style={{ fontWeight: 500 }}>{c.name}</td>
                <td style={{ color: "var(--muted)" }}>{c.email}</td>
                <td>
                  <span className={"badge " + (c.isActive !== false ? "pos" : "warn")}>
                    <span className="dot" />{c.isActive !== false ? "Active" : "Inactive"}
                  </span>
                </td>
                <td style={{ color: "var(--muted)" }}>{fmtDate(c.createdAt)}</td>
                <td style={{ textAlign: "right" }}>
                  <span style={{ display: "inline-flex", gap: 4 }}>
                    <button className="btn btn-ghost" style={{ padding: "0 6px" }} onClick={() => openEdit(c)}>{I.edit}</button>
                    <button className="btn btn-ghost" style={{ padding: "0 6px", color: "var(--neg)" }} onClick={() => handleDeactivate(c.id)}>{I.trash}</button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Products ─────────────────────────────────────────────────────────────────

type ProdSort = "name" | "category" | "pricePerUnit" | "stock";

function ProductsPanel() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editingStock, setEditingStock] = useState<{ id: number; value: string } | null>(null);
  const [form, setForm] = useState({ name: "", category: "", pricePerUnit: "", stock: "" });
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const { sortKey, sortDir, toggle } = useSort<ProdSort>("name");

  useEffect(() => {
    adminApi.getProducts().then(setProducts).finally(() => setLoading(false));
  }, []);

  const displayed = useMemo(() => {
    const q = search.toLowerCase();
    const out = products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    );
    return out.sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortKey === "name") return a.name.localeCompare(b.name) * dir;
      if (sortKey === "category") return a.category.localeCompare(b.category) * dir;
      if (sortKey === "pricePerUnit") return (a.pricePerUnit - b.pricePerUnit) * dir;
      if (sortKey === "stock") return (a.stock - b.stock) * dir;
      return 0;
    });
  }, [products, search, sortKey, sortDir]);

  const handleCreate = async () => {
    if (!form.name || !form.category || !form.pricePerUnit || !form.stock) return;
    setSaving(true);
    try {
      const created = await adminApi.createProduct({
        name: form.name, category: form.category,
        pricePerUnit: parseFloat(form.pricePerUnit), stock: parseInt(form.stock),
      });
      setProducts((prev) => [...prev, created]);
      setShowAdd(false);
      setForm({ name: "", category: "", pricePerUnit: "", stock: "" });
    } finally {
      setSaving(false);
    }
  };

  const handleStockSave = async (id: number) => {
    if (!editingStock) return;
    const newStock = parseInt(editingStock.value);
    if (isNaN(newStock) || newStock < 0) return;
    await adminApi.updateStock(id, newStock);
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, stock: newStock } : p)));
    setEditingStock(null);
  };

  if (loading) return <div className="empty"><div className="spinner" style={{ margin: "0 auto" }} /></div>;

  const Th = ({ k, children, align }: { k: ProdSort; children: React.ReactNode; align?: "right" }) => (
    <SortTh active={sortKey === k} dir={sortDir} onClick={() => toggle(k)} align={align}>{children}</SortTh>
  );

  return (
    <div>
      <div style={{ padding: "14px 18px", display: "flex", gap: 10, alignItems: "center" }}>
        <div className="search" style={{ flex: 1 }}>
          <span style={{ display: "flex", width: 15, height: 15, color: "var(--muted)" }}>{I.search}</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or category…" />
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>{I.plus}<span>Add Product</span></button>
      </div>

      {showAdd && (
        <div style={{ margin: "0 18px 16px", padding: 16, border: "1px solid var(--line)", borderRadius: "var(--radius)", background: "var(--surface-2)" }}>
          <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 12 }}>New Product</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="field"><label>Name</label><input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Product name" /></div>
            <div className="field"><label>Category</label><input value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} placeholder="e.g. Electronics" /></div>
            <div className="field"><label>Price per unit ($)</label><input type="number" value={form.pricePerUnit} onChange={(e) => setForm((f) => ({ ...f, pricePerUnit: e.target.value }))} placeholder="0.00" /></div>
            <div className="field"><label>Initial stock</label><input type="number" value={form.stock} onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))} placeholder="0" /></div>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 12 }}>
            <button className="btn btn-ghost" onClick={() => setShowAdd(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleCreate} disabled={saving}>{saving ? "Saving…" : "Save"}</button>
          </div>
        </div>
      )}

      <div style={{ overflowX: "auto" }}>
        <table className="tx-table">
          <thead>
            <tr>
              <Th k="name">Name</Th>
              <Th k="category">Category</Th>
              <Th k="pricePerUnit" align="right">Price</Th>
              <Th k="stock" align="right">Stock</Th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {displayed.length === 0 && <tr><td colSpan={5}><div className="empty">No products found.</div></td></tr>}
            {displayed.map((p) => (
              <tr key={p.id}>
                <td style={{ fontWeight: 500 }}>{p.name}</td>
                <td><span className="badge"><span className="dot" />{p.category}</span></td>
                <td className="amount" style={{ textAlign: "right" }}>{fmtMoneyExact(p.pricePerUnit)}</td>
                <td className="mono" style={{ textAlign: "right", color: p.stock < 10 ? "var(--neg)" : "var(--ink)" }}>
                  {editingStock?.id === p.id ? (
                    <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                      <input
                        type="number"
                        value={editingStock.value}
                        onChange={(e) => setEditingStock({ id: p.id, value: e.target.value })}
                        style={{ width: 70, height: 28, padding: "0 8px", border: "1px solid var(--accent-2)", borderRadius: 6, fontFamily: "inherit", fontSize: 13 }}
                        autoFocus
                      />
                      <button className="btn btn-primary" style={{ height: 28, padding: "0 8px" }} onClick={() => handleStockSave(p.id)}>{I.check}</button>
                      <button className="btn btn-ghost" style={{ height: 28, padding: "0 8px" }} onClick={() => setEditingStock(null)}>{I.close}</button>
                    </span>
                  ) : p.stock}
                </td>
                <td style={{ textAlign: "right" }}>
                  {editingStock?.id !== p.id && (
                    <button className="btn" style={{ fontSize: 12, padding: "4px 10px", height: "auto" }} onClick={() => setEditingStock({ id: p.id, value: String(p.stock) })}>
                      Update Stock
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Users ─────────────────────────────────────────────────────────────────────

type UserSort = "username" | "role" | "salesCount" | "reviewRate" | "satisfactionRate" | "createdAt";

function UsersPanel() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [allSales, setAllSales] = useState<Sale[]>([]);
  const [allSentiments, setAllSentiments] = useState<Sentiment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { sortKey, sortDir, toggle } = useSort<UserSort>("username");

  useEffect(() => {
    Promise.all([
      adminApi.getUsers(),
      salesApi.getAllSales(0, 1000),
      salesApi.getAllSentiments(),
    ])
      .then(([u, salesRes, sentiments]) => {
        setUsers(u);
        setAllSales(salesRes.content);
        setAllSentiments(sentiments);
      })
      .finally(() => setLoading(false));
  }, []);

  const enriched = useMemo(() => {
    return users.map((u) => {
      const userSales = allSales.filter((s) => s.processedBy === u.username);
      const saleIds = new Set(userSales.map((s) => Number(s.id)));
      const reviewedCount = userSales.filter((s) => s.hasReview).length;
      const sentiments = allSentiments.filter((s) => saleIds.has(Number(s.saleId)));
      const positive = sentiments.filter((s) => s.sentiment === "positive").length;
      const neutral = sentiments.filter((s) => s.sentiment === "neutral").length;
      return {
        ...u,
        salesCount: userSales.length,
        reviewRate: userSales.length > 0 ? (reviewedCount / userSales.length) * 100 : null,
        satisfactionRate: sentiments.length > 0 ? (positive * 100 + neutral * 50) / (sentiments.length * 100) * 100 : null,
      };
    });
  }, [users, allSales, allSentiments]);

  const displayed = useMemo(() => {
    const q = search.toLowerCase();
    const out = enriched.filter(
      (u) => u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
    return out.sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortKey === "username") return a.username.localeCompare(b.username) * dir;
      if (sortKey === "role") return a.role.localeCompare(b.role) * dir;
      if (sortKey === "salesCount") return (a.salesCount - b.salesCount) * dir;
      if (sortKey === "reviewRate") return ((a.reviewRate ?? -1) - (b.reviewRate ?? -1)) * dir;
      if (sortKey === "satisfactionRate") return ((a.satisfactionRate ?? -1) - (b.satisfactionRate ?? -1)) * dir;
      if (sortKey === "createdAt") return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * dir;
      return 0;
    });
  }, [enriched, search, sortKey, sortDir]);

  const handleToggleRole = async (id: number) => {
    const updated = await adminApi.toggleRole(id);
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role: updated.role } : u)));
  };

  const handleDelete = async (id: number) => {
    await adminApi.deleteUser(id);
    setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  if (loading) return <div className="empty"><div className="spinner" style={{ margin: "0 auto" }} /></div>;

  const Th = ({ k, children, align }: { k: UserSort; children: React.ReactNode; align?: "right" }) => (
    <SortTh active={sortKey === k} dir={sortDir} onClick={() => toggle(k)} align={align}>{children}</SortTh>
  );

  return (
    <div>
      <div style={{ padding: "14px 18px" }}>
        <div className="search">
          <span style={{ display: "flex", width: 15, height: 15, color: "var(--muted)" }}>{I.search}</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by username or email…" />
        </div>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table className="tx-table">
          <thead>
            <tr>
              <Th k="username">Username</Th>
              <th>Email</th>
              <Th k="role">Role</Th>
              <Th k="salesCount" align="right">Sales</Th>
              <Th k="reviewRate" align="right">Review Rate</Th>
              <Th k="satisfactionRate">Satisfaction</Th>
              <Th k="createdAt">Joined</Th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {displayed.length === 0 && <tr><td colSpan={8}><div className="empty">No users found.</div></td></tr>}
            {displayed.map((u) => {
              const isSelf = u.username === currentUser?.sub;
              return (
                <tr key={u.id}>
                  <td>
                    <div className="tx-customer">
                      <div className="tx-avatar" style={{ background: avatarColor(u.username) }}>{initials(u.username)}</div>
                      <div>
                        <span style={{ fontWeight: 500 }}>{u.username}</span>
                        {isSelf && <span style={{ marginLeft: 8, fontSize: 11.5, color: "var(--muted)" }}>(you)</span>}
                      </div>
                    </div>
                  </td>
                  <td style={{ color: "var(--muted)" }}>{u.email}</td>
                  <td>
                    <span className={"badge " + (u.role === "ADMIN" ? "warn" : "pos")}>
                      <span className="dot" />{u.role}
                    </span>
                  </td>
                  <td className="mono" style={{ textAlign: "right" }}>{u.salesCount}</td>
                  <td style={{ textAlign: "right" }}>
                    {u.reviewRate !== null ? (
                      <span className={`badge ${u.reviewRate >= 50 ? "pos" : u.reviewRate >= 25 ? "warn" : "neg"}`}>
                        <span className="dot" />{u.reviewRate.toFixed(0)}%
                      </span>
                    ) : <span style={{ color: "var(--muted)" }}>—</span>}
                  </td>
                  <td>
                    {u.satisfactionRate !== null ? (
                      <span className={`badge ${u.satisfactionRate >= 70 ? "pos" : u.satisfactionRate >= 40 ? "warn" : "neg"}`}>
                        <span className="dot" />{u.satisfactionRate.toFixed(0)}%
                      </span>
                    ) : <span style={{ color: "var(--muted)" }}>—</span>}
                  </td>
                  <td style={{ color: "var(--muted)" }}>{fmtDate(u.createdAt)}</td>
                  <td style={{ textAlign: "right" }}>
                    {!isSelf && (
                      <span style={{ display: "inline-flex", gap: 4 }}>
                        <button className="btn btn-ghost" style={{ padding: "0 6px", fontSize: 11 }} onClick={() => handleToggleRole(u.id)}>
                          {u.role === "ADMIN" ? "→ User" : "→ Admin"}
                        </button>
                        <button className="btn btn-ghost" style={{ padding: "0 6px", color: "var(--neg)" }} onClick={() => handleDelete(u.id)}>{I.trash}</button>
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export function Admin() {
  const [tab, setTab] = useState<AdminTab>("products");

  return (
    <div>
      <div className="page-head" style={{ alignItems: "center" }}>
        <div><div className="page-title">Admin Panel</div></div>
      </div>

      <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
        <div className="seg" style={{ padding: 6, borderRadius: 12 }}>
          {([
            { k: "customers", l: "Customers", icon: I.users },
            { k: "products",  l: "Products",  icon: I.tag },
            { k: "users",     l: "Users",     icon: I.shield },
          ] as const).map((t) => (
            <button
              key={t.k}
              className={tab === t.k ? "on" : ""}
              onClick={() => setTab(t.k)}
              style={{ padding: "8px 16px", display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13 }}
            >
              <span style={{ display: "inline-flex", width: 14, height: 14 }}>{t.icon}</span>
              {t.l}
            </button>
          ))}
        </div>
      </div>

      <div className="card" style={{ maxWidth: 960, margin: "0 auto" }}>
        {tab === "customers" && <CustomersPanel />}
        {tab === "products" && <ProductsPanel />}
        {tab === "users" && <UsersPanel />}
      </div>
    </div>
  );
}
