import { useState } from "react";
import { PackagePlus, X, CheckCircle } from "lucide-react";
import { salesApi } from "../../api/sales.api";
import type { SaleRequest } from "../../types/sale";

interface SaleFormProps {
  onSuccess?: () => void;
  onClose?: () => void;
}

export default function SaleForm({ onSuccess, onClose }: SaleFormProps) {
  const [form, setForm] = useState<SaleRequest>({
    productId: undefined,
    quantity: undefined,
    customerId: undefined,
  });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  const set = (field: keyof SaleRequest, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value === "" ? undefined : Number(value),
    }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      await salesApi.createSale(form);
      setMsg({ text: "Satış başarıyla oluşturuldu.", ok: true });
      setForm({
        productId: undefined,
        quantity: undefined,
        customerId: undefined,
      });
      setTimeout(() => {
        onSuccess?.();
      }, 900);
    } catch {
      setMsg({ text: "Satış oluşturulurken hata oluştu.", ok: false });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      {/* Başlık */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-50">
        <div className="flex items-center gap-2">
          <div
            className="h-8 w-8 rounded-lg flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #6366f1, #7c3aed)" }}
          >
            <PackagePlus size={15} className="text-white" />
          </div>
          <h2 className="text-sm font-bold text-slate-800">Yeni Satış</h2>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="h-7 w-7 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center hover:bg-slate-100 transition-colors"
          >
            <X size={14} className="text-slate-400" />
          </button>
        )}
      </div>

      <form onSubmit={onSubmit} className="p-6 flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Müşteri ID */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
              Müşteri ID
            </label>
            <input
              type="number"
              min={1}
              placeholder="örn. 12"
              value={form.customerId ?? ""}
              onChange={(e) => set("customerId", e.target.value)}
              required
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
            />
          </div>

          {/* Ürün ID */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
              Ürün ID
            </label>
            <input
              type="number"
              min={1}
              placeholder="örn. 5"
              value={form.productId ?? ""}
              onChange={(e) => set("productId", e.target.value)}
              required
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
            />
          </div>

          {/* Adet */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
              Adet
            </label>
            <input
              type="number"
              min={1}
              placeholder="örn. 3"
              value={form.quantity ?? ""}
              onChange={(e) => set("quantity", e.target.value)}
              required
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
            />
          </div>
        </div>

        {msg && (
          <div
            className={`flex items-center gap-2 text-xs font-medium px-3 py-2 rounded-lg ${
              msg.ok
                ? "bg-emerald-50 text-emerald-600"
                : "bg-red-50 text-red-500"
            }`}
          >
            {msg.ok && <CheckCircle size={14} />}
            {msg.text}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto sm:self-end px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition"
          style={{
            background: loading
              ? "#a5b4fc"
              : "linear-gradient(135deg, #6366f1, #7c3aed)",
          }}
        >
          {loading ? "Kaydediliyor..." : "Satışı Oluştur"}
        </button>
      </form>
    </div>
  );
}
