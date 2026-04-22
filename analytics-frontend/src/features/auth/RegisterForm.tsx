import { useState } from "react";
import { authApi } from "../../api/auth.api";

export default function RegisterForm() {
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      await authApi.register(form);
      setMsg({ text: "Kayıt başarılı! Giriş yapabilirsiniz.", ok: true });
      setForm({ username: "", email: "", password: "" });
    } catch {
      setMsg({ text: "Kayıt sırasında bir hata oluştu.", ok: false });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
          Kullanıcı Adı
        </label>
        <input
          value={form.username}
          placeholder="kullanici_adi"
          autoComplete="username"
          required
          onChange={(e) => setForm({ ...form, username: e.target.value })}
          className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
          E-posta
        </label>
        <input
          value={form.email}
          placeholder="ornek@mail.com"
          type="email"
          autoComplete="email"
          required
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
          Şifre
        </label>
        <input
          value={form.password}
          placeholder="••••••••"
          type="password"
          autoComplete="new-password"
          required
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
        />
      </div>

      {msg && (
        <p
          className={`text-xs font-medium px-3 py-2 rounded-lg ${
            msg.ok ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500"
          }`}
        >
          {msg.text}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-1 w-full py-2.5 rounded-xl text-sm font-semibold text-white transition"
        style={{
          background: loading
            ? "#a5b4fc"
            : "linear-gradient(135deg, #6366f1, #7c3aed)",
        }}
      >
        {loading ? "Kayıt yapılıyor..." : "Kayıt Ol"}
      </button>
    </form>
  );
}
