import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  Package,
  UserCog,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  ShieldCheck,
  ShieldOff,
} from "lucide-react";
import { adminApi, type AdminCustomer, type AdminProduct, type AdminUser } from "../../api/admin.api";
import { useAuth } from "../../features/auth/AuthContext";

type Tab = "customers" | "products" | "users";

// ── Reusable input ────────────────────────────────────────────────────────────

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-slate-500">{label}</label>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
      />
    </div>
  );
}

// ── Add/Edit form panel ───────────────────────────────────────────────────────

function FormPanel({
  title,
  onClose,
  onSubmit,
  children,
}: {
  title: string;
  onClose: () => void;
  onSubmit: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-indigo-100 rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-700">{title}</p>
        <button onClick={onClose}>
          <X size={16} className="text-slate-400 hover:text-slate-600" />
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{children}</div>
      <div className="flex justify-end gap-2">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm font-semibold text-slate-500 border border-slate-200 rounded-xl hover:bg-slate-50 transition"
        >
          Cancel
        </button>
        <button
          onClick={onSubmit}
          className="px-4 py-2 text-sm font-semibold text-white rounded-xl transition hover:opacity-90"
          style={{ background: "linear-gradient(135deg, #6366f1, #7c3aed)" }}
        >
          Save
        </button>
      </div>
    </div>
  );
}

// ── Table wrapper ─────────────────────────────────────────────────────────────

function Table({ headers, children }: { headers: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100">
            {headers.map((h) => (
              <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">{children}</tbody>
      </table>
    </div>
  );
}

// ── Customers tab ─────────────────────────────────────────────────────────────

function CustomersTab() {
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<AdminCustomer | null>(null);
  const [form, setForm] = useState({ name: "", email: "" });

  useEffect(() => {
    adminApi.getCustomers().then(setCustomers).finally(() => setLoading(false));
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: "", email: "" });
    setShowAdd(true);
  };

  const openEdit = (c: AdminCustomer) => {
    setEditing(c);
    setForm({ name: c.name, email: c.email });
    setShowAdd(true);
  };

  const handleSubmit = async () => {
    if (!form.name || !form.email) return;
    if (editing) {
      const updated = await adminApi.updateCustomer(editing.id, form.name, form.email);
      setCustomers((prev) => prev.map((c) => (c.id === editing.id ? { ...c, ...updated } : c)));
    } else {
      const created = await adminApi.createCustomer(form.name, form.email);
      setCustomers((prev) => [...prev, created]);
    }
    setShowAdd(false);
  };

  const handleDeactivate = async (id: number) => {
    await adminApi.deactivateCustomer(id);
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white rounded-xl hover:opacity-90 transition"
          style={{ background: "linear-gradient(135deg, #6366f1, #7c3aed)" }}
        >
          <Plus size={14} /> Add Customer
        </button>
      </div>

      {showAdd && (
        <FormPanel
          title={editing ? "Edit Customer" : "New Customer"}
          onClose={() => setShowAdd(false)}
          onSubmit={handleSubmit}
        >
          <Field label="Name" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} placeholder="Full name" />
          <Field label="Email" value={form.email} type="email" onChange={(v) => setForm((f) => ({ ...f, email: v }))} placeholder="email@example.com" />
        </FormPanel>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "#6366f1 transparent #6366f1 #6366f1" }} />
        </div>
      ) : (
        <Table headers={["ID", "Name", "Email", "Joined", ""]}>
          {customers.map((c) => (
            <tr key={c.id} className="hover:bg-slate-50">
              <td className="px-4 py-3 text-slate-400 text-xs">#{c.id}</td>
              <td className="px-4 py-3 font-medium text-slate-800">{c.name}</td>
              <td className="px-4 py-3 text-slate-500">{c.email}</td>
              <td className="px-4 py-3 text-slate-400 text-xs">
                {new Date(c.createdAt).toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" })}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-2">
                  <button onClick={() => openEdit(c)} className="p-1.5 rounded-lg hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 transition">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => handleDeactivate(c.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition">
                    <Trash2 size={14} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  );
}

// ── Products tab ──────────────────────────────────────────────────────────────

function ProductsTab() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editingStock, setEditingStock] = useState<{ id: number; value: string } | null>(null);
  const [form, setForm] = useState({ name: "", category: "", pricePerUnit: "", stock: "" });

  useEffect(() => {
    adminApi.getProducts().then(setProducts).finally(() => setLoading(false));
  }, []);

  const handleCreate = async () => {
    if (!form.name || !form.category || !form.pricePerUnit || !form.stock) return;
    const created = await adminApi.createProduct({
      name: form.name,
      category: form.category,
      pricePerUnit: parseFloat(form.pricePerUnit),
      stock: parseInt(form.stock),
    });
    setProducts((prev) => [...prev, created]);
    setShowAdd(false);
    setForm({ name: "", category: "", pricePerUnit: "", stock: "" });
  };

  const handleStockSave = async (id: number) => {
    if (!editingStock) return;
    const newStock = parseInt(editingStock.value);
    if (isNaN(newStock) || newStock < 0) return;
    await adminApi.updateStock(id, newStock);
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, stock: newStock } : p)));
    setEditingStock(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white rounded-xl hover:opacity-90 transition"
          style={{ background: "linear-gradient(135deg, #6366f1, #7c3aed)" }}
        >
          <Plus size={14} /> Add Product
        </button>
      </div>

      {showAdd && (
        <FormPanel title="New Product" onClose={() => setShowAdd(false)} onSubmit={handleCreate}>
          <Field label="Name" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} placeholder="Product name" />
          <Field label="Category" value={form.category} onChange={(v) => setForm((f) => ({ ...f, category: v }))} placeholder="e.g. Electronics" />
          <Field label="Price per Unit ($)" type="number" value={form.pricePerUnit} onChange={(v) => setForm((f) => ({ ...f, pricePerUnit: v }))} placeholder="0.00" />
          <Field label="Initial Stock" type="number" value={form.stock} onChange={(v) => setForm((f) => ({ ...f, stock: v }))} placeholder="0" />
        </FormPanel>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "#6366f1 transparent #6366f1 #6366f1" }} />
        </div>
      ) : (
        <Table headers={["Name", "Category", "Price", "Stock", ""]}>
          {products.map((p) => (
            <tr key={p.id} className="hover:bg-slate-50">
              <td className="px-4 py-3 font-medium text-slate-800">{p.name}</td>
              <td className="px-4 py-3">
                <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full">{p.category}</span>
              </td>
              <td className="px-4 py-3 text-slate-600">${p.pricePerUnit?.toLocaleString("en-US")}</td>
              <td className="px-4 py-3">
                {editingStock?.id === p.id ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={editingStock.value}
                      onChange={(e) => setEditingStock({ id: p.id, value: e.target.value })}
                      className="w-20 px-2 py-1 text-sm border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
                      autoFocus
                    />
                    <button onClick={() => handleStockSave(p.id)} className="p-1 text-emerald-500 hover:text-emerald-600">
                      <Check size={14} />
                    </button>
                    <button onClick={() => setEditingStock(null)} className="p-1 text-slate-400 hover:text-slate-600">
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <span className={`font-semibold ${p.stock <= 5 ? "text-red-500" : "text-slate-800"}`}>{p.stock}</span>
                )}
              </td>
              <td className="px-4 py-3 text-right">
                {editingStock?.id !== p.id && (
                  <button
                    onClick={() => setEditingStock({ id: p.id, value: String(p.stock) })}
                    className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-500 hover:border-indigo-300 hover:text-indigo-600 transition"
                  >
                    Update Stock
                  </button>
                )}
              </td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  );
}

// ── Users tab ─────────────────────────────────────────────────────────────────

function UsersTab() {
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

  return (
    <div>
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "#6366f1 transparent #6366f1 #6366f1" }} />
        </div>
      ) : (
        <Table headers={["Username", "Email", "Role", "Joined", ""]}>
          {users.map((u) => {
            const isSelf = u.username === currentUser?.sub;
            return (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-800">
                  {u.username}
                  {isSelf && <span className="ml-2 text-xs text-indigo-400">(you)</span>}
                </td>
                <td className="px-4 py-3 text-slate-500">{u.email}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                    u.role === "ADMIN"
                      ? "bg-violet-100 text-violet-700"
                      : "bg-slate-100 text-slate-500"
                  }`}>
                    {u.role === "ADMIN" ? <ShieldCheck size={11} /> : <UserCog size={11} />}
                    {u.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-400 text-xs">
                  {new Date(u.createdAt).toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" })}
                </td>
                <td className="px-4 py-3">
                  {!isSelf && (
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleToggleRole(u.id)}
                        title={u.role === "ADMIN" ? "Revoke Admin" : "Make Admin"}
                        className="p-1.5 rounded-lg hover:bg-violet-50 text-slate-400 hover:text-violet-600 transition"
                      >
                        {u.role === "ADMIN" ? <ShieldOff size={14} /> : <ShieldCheck size={14} />}
                      </button>
                      <button
                        onClick={() => handleDelete(u.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </Table>
      )}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  { key: "customers", label: "Customers", icon: <Users size={14} /> },
  { key: "products", label: "Products", icon: <Package size={14} /> },
  { key: "users", label: "Users", icon: <UserCog size={14} /> },
];

export default function AdminPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("customers");

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Topbar */}
      <div className="bg-white border-b border-slate-100 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft size={16} />
            Dashboard
          </button>
          <span className="text-sm font-bold text-slate-800">Admin Panel</span>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-5">
        {/* Tab nav */}
        <div className="flex gap-2">
          {TABS.map(({ key, label, icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                tab === key
                  ? "text-white"
                  : "bg-white border border-slate-200 text-slate-500 hover:bg-slate-50"
              }`}
              style={tab === key ? { background: "linear-gradient(135deg, #6366f1, #7c3aed)" } : undefined}
            >
              {icon}
              {label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6">
          {tab === "customers" && <CustomersTab />}
          {tab === "products" && <ProductsTab />}
          {tab === "users" && <UsersTab />}
        </div>
      </main>
    </div>
  );
}
