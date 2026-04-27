import { useState } from "react";
import LoginForm from "../../features/auth/LoginForm";
import RegisterForm from "../../features/auth/RegisterForm";

type Tab = "login" | "register";

export default function AuthPage() {
  const [tab, setTab] = useState<Tab>("login");

  return (
    <div style={{
      minHeight: "100vh",
      background: "var(--bg)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "16px",
    }}>
      <div style={{ width: "100%", maxWidth: 360 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 28 }}>
          <div style={{
            width: 46, height: 46,
            borderRadius: 13,
            background: "linear-gradient(135deg, var(--accent-2), var(--accent))",
            display: "flex", alignItems: "center", justifyContent: "center",
            marginBottom: 14,
            boxShadow: "var(--shadow-md)",
          }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <div style={{ fontSize: 17, fontWeight: 700, color: "var(--ink)", letterSpacing: "-0.3px" }}>
            Sale Panel
          </div>
          <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 3 }}>
            {tab === "login" ? "Log in to your account" : "Create a new account to get started"}
          </div>
        </div>

        <div style={{
          background: "var(--surface)",
          border: "1px solid var(--line)",
          borderRadius: "var(--radius-lg)",
          padding: 24,
          boxShadow: "var(--shadow-sm)",
        }}>
          <div className="seg" style={{ display: "flex", width: "100%", marginBottom: 20 }}>
            <button
              className={tab === "login" ? "on" : ""}
              onClick={() => setTab("login")}
              style={{ flex: 1, padding: "8px 0", fontSize: 13 }}
            >
              Log In
            </button>
            <button
              className={tab === "register" ? "on" : ""}
              onClick={() => setTab("register")}
              style={{ flex: 1, padding: "8px 0", fontSize: 13 }}
            >
              Sign Up
            </button>
          </div>

          {tab === "login" ? <LoginForm /> : <RegisterForm onSuccess={() => setTab("login")} />}
        </div>

        <p style={{ textAlign: "center", fontSize: 12, color: "var(--muted)", marginTop: 18 }}>
          {tab === "login" ? (
            <>Don't have an account?{" "}
              <button onClick={() => setTab("register")} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--accent-2)", fontSize: 12, fontWeight: 600, padding: 0 }}>
                Sign Up
              </button>
            </>
          ) : (
            <>Already have an account?{" "}
              <button onClick={() => setTab("login")} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--accent-2)", fontSize: 12, fontWeight: 600, padding: 0 }}>
                Log In
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
