import { useState } from "react";
import { authApi } from "../../api/auth.api";
import { useAuth } from "./AuthContext";

export default function LoginForm() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const token = await authApi.login({ username, password });
      login(token);
    } catch {
      setMsg({ text: "Invalid username or password.", ok: false });
      localStorage.removeItem("token");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div className="field">
        <label>Username</label>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="your_username"
          autoComplete="username"
          required
        />
      </div>
      <div className="field">
        <label>Password</label>
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          type="password"
          autoComplete="current-password"
          required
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
        {loading ? "Signing in…" : "Sign In"}
      </button>
    </form>
  );
}
