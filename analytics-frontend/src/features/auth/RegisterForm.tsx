import { useState } from "react";
import { authApi } from "../../api/auth.api";

interface Props {
  onSuccess: () => void;
}

export default function RegisterForm({ onSuccess }: Props) {
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      await authApi.register(form);
      setMsg({ text: "Account created! Redirecting to login…", ok: true });
      setForm({ username: "", email: "", password: "" });
      setTimeout(onSuccess, 1200);
    } catch {
      setMsg({ text: "Registration failed. Username may already be taken.", ok: false });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div className="field">
        <label>Username</label>
        <input
          value={form.username}
          placeholder="your_username"
          autoComplete="username"
          required
          onChange={(e) => setForm({ ...form, username: e.target.value })}
        />
      </div>
      <div className="field">
        <label>Email</label>
        <input
          value={form.email}
          placeholder="you@example.com"
          type="email"
          autoComplete="email"
          required
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
      </div>
      <div className="field">
        <label>Password</label>
        <input
          value={form.password}
          placeholder="••••••••"
          type="password"
          autoComplete="new-password"
          required
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
      </div>
      {msg && (
        <div style={{
          fontSize: 12, padding: "7px 10px",
          borderRadius: "var(--radius)",
          color: msg.ok ? "var(--pos)" : "var(--neg)",
          background: msg.ok
            ? "color-mix(in srgb, var(--pos) 10%, transparent)"
            : "color-mix(in srgb, var(--neg) 10%, transparent)",
          border: `1px solid color-mix(in srgb, ${msg.ok ? "var(--pos)" : "var(--neg)"} 25%, transparent)`,
        }}>
          {msg.text}
        </div>
      )}
      <button
        type="submit"
        className="btn btn-primary"
        disabled={loading}
        style={{ width: "100%", justifyContent: "center", height: 40, marginTop: 2 }}
      >
        {loading ? "Creating account…" : "Create Account"}
      </button>
    </form>
  );
}
