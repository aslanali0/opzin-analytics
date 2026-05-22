import { useEffect, useState } from "react";
import { I } from "../../components/icons";
import { adminApi, type AdminCustomer, type AdminProduct, type AdminUser } from "../../api/admin.api";
import { useAuth } from "../../features/auth/AuthContext";
import { fmtMoneyExact, fmtDate, initials, avatarColor } from "../../lib/format";

type AdminTab = "customers" | "products" | "users";

// ── Customers ────────────────────────────────────────────────────────────────

function CustomersPanel() {
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<AdminCustomer | null>(null);
  const [form, setForm] = useState({ name: "", email: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.getCustomers().then(setCustomers).finally(() => setLoading(false));
  }, []);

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

  return (
    <div>
      <div style={{ padding: "14px 18px", display: "flex", justifyContent: "flex-end" }}>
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
            <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      )}

      <div style={{ overflowX: "auto" }}>
        <table className="tx-table">
          <thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Joined</th><th></th></tr></thead>
          <tbody>
            {customers.map((c) => (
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

function ProductsPanel() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editingStock, setEditingStock] = useState<{ id: number; value: string } | null>(null);
  const [form, setForm] = useState({ name: "", category: "", pricePerUnit: "", stock: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.getProducts().then(setProducts).finally(() => setLoading(false));
  }, []);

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

  return (
    <div>
      <div style={{ padding: "14px 18px", display: "flex", justifyContent: "flex-end" }}>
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
          <thead><tr><th>Name</th><th>Category</th><th style={{ textAlign: "right" }}>Price</th><th style={{ textAlign: "right" }}>Stock</th><th></th></tr></thead>
          <tbody>
            {products.map((p) => (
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

function UsersPanel() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getUsers().then(setUsers).finally(() => setLoading(false));
  }, []);

  const handleToggleRole = async (id: number) => {
    const updated = await adminApi.toggleRole(id);
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role: updated.role } : u)));
  };

  const handleDelete = async (id: number) => {
    await adminApi.deleteUser(id);
    setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  if (loading) return <div className="empty"><div className="spinner" style={{ margin: "0 auto" }} /></div>;

  return (
    <div style={{ overflowX: "auto" }}>
      <table className="tx-table">
        <thead><tr><th>Username</th><th>Email</th><th>Role</th><th>Joined</th><th></th></tr></thead>
        <tbody>
          {users.map((u) => {
            const isSelf = u.username === currentUser?.username;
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
            { k: "products",  l: "Products",  icon: I.shield },
            { k: "users",     l: "Users",     icon: I.users },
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

      <div className="card" style={{ maxWidth: 860, margin: "0 auto" }}>
        {tab === "customers" && <CustomersPanel />}
        {tab === "products" && <ProductsPanel />}
        {tab === "users" && <UsersPanel />}
      </div>
    </div>
  );
}
