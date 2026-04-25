import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { TrendingUp, Package, Sparkles, Plus, X, Brain, ShieldCheck } from "lucide-react";
import { salesApi } from "../../api/sales.api";
import { useAuth } from "../../features/auth/AuthContext";
import type { DayStat, SalesStats } from "../../types/sale";
import SaleForm from "../../features/sales/SaleForm";
import SaleList from "../../components/sale/SaleList";

function SalesBarChart({ days }: { days: DayStat[] }) {
  const max = Math.max(...days.map((d) => d.total), 1);
  const chartH = 80;
  const barW = 28;
  const gap = 12;
  const totalW = days.length * (barW + gap) - gap;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
        Last 7 Days
      </p>
      <svg
        width={totalW}
        height={chartH + 20}
        viewBox={`0 0 ${totalW} ${chartH + 20}`}
      >
        {days.map((d, i) => {
          const barH = max > 0 ? Math.max(4, (d.total / max) * chartH) : 4;
          const x = i * (barW + gap);
          const y = chartH - barH;
          const label = new Date(d.date + "T00:00:00").toLocaleDateString(
            "en-US",
            { weekday: "short" },
          );
          return (
            <g key={d.date}>
              <rect x={x} y={0} width={barW} height={chartH} rx={6} fill="#f1f5f9" />
              <rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx={6}
                fill={d.total > 0 ? "#6366f1" : "#e2e8f0"}
              />
              <text
                x={x + barW / 2}
                y={chartH + 14}
                textAnchor="middle"
                fontSize={10}
                fill="#94a3b8"
                fontFamily="inherit"
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function SalesDashboard() {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [stats, setStats] = useState<SalesStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  const loadStats = useCallback(async () => {
    setLoading(true);
    try {
      const data = await salesApi.getStats();
      setStats(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleSaleSuccess = () => {
    setShowForm(false);
    setRefreshKey((k) => k + 1);
    loadStats();
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Topbar */}
      <div className="bg-white border-b border-slate-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="h-9 w-9 rounded-xl flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #6366f1, #7c3aed)",
              }}
            >
              <Sparkles size={17} className="text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-800 leading-none">
                Sales Dashboard
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Overview and transaction management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 hidden sm:block">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
            {isAdmin && (
              <button
                onClick={() => navigate("/admin")}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-violet-600 bg-violet-50 hover:bg-violet-100 transition-colors"
              >
                <ShieldCheck size={15} />
                Admin
              </button>
            )}
            <button
              onClick={() => navigate("/insights")}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-colors"
            >
              <Brain size={15} />
              Insights
            </button>
            <button
              onClick={() => setShowForm((v) => !v)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
              style={{
                background: "linear-gradient(135deg, #6366f1, #7c3aed)",
              }}
            >
              {showForm ? <X size={15} /> : <Plus size={15} />}
              {showForm ? "Cancel" : "New Sale"}
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
              style={{
                background: "linear-gradient(135deg, #6366f1, #7c3aed)",
              }}
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* New Sale Form */}
        {showForm && (
          <SaleForm
            onSuccess={handleSaleSuccess}
            onClose={() => setShowForm(false)}
          />
        )}

        {/* Stats Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-slate-100 p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                  Total Revenue
                </p>
                <div className="h-8 w-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                  <TrendingUp size={16} className="text-emerald-500" />
                </div>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800 tracking-tight">
                  {loading
                    ? "—"
                    : `$${stats?.totalAmount?.toLocaleString("en-US") ?? 0}`}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">All time</p>
              </div>
              <div className="h-1 rounded-full bg-slate-100">
                <div className="h-full w-3/5 rounded-full bg-emerald-400 opacity-60" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                  Sales Count
                </p>
                <div className="h-8 w-8 rounded-lg bg-indigo-50 flex items-center justify-center">
                  <Package size={16} className="text-indigo-500" />
                </div>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800 tracking-tight">
                  {loading ? "—" : stats?.totalSales?.toString() ?? "0"}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Total transactions
                </p>
              </div>
              <div className="h-1 rounded-full bg-slate-100">
                <div className="h-full w-2/5 rounded-full bg-indigo-400 opacity-60" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                  Avg. Basket
                </p>
                <div className="h-8 w-8 rounded-lg bg-violet-50 flex items-center justify-center">
                  <TrendingUp size={16} className="text-violet-500" />
                </div>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800 tracking-tight">
                  {loading
                    ? "—"
                    : `$${Math.round(stats?.avgAmount ?? 0).toLocaleString("en-US")}`}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">Per transaction</p>
              </div>
              <div className="h-1 rounded-full bg-slate-100">
                <div className="h-full w-1/2 rounded-full bg-violet-400 opacity-60" />
              </div>
            </div>
          </div>

          {/* Chart Card */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                Sales Chart
              </p>
              <div
                className="h-2 w-2 rounded-full"
                style={{ background: "#6366f1" }}
              />
            </div>
            {loading || !stats ? (
              <div className="flex-1 flex items-center justify-center">
                <div
                  className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin"
                  style={{ borderColor: "#6366f1 transparent #6366f1 #6366f1" }}
                />
              </div>
            ) : (
              <SalesBarChart days={stats.last7Days} />
            )}
          </div>
        </div>

        {/* Transaction History List */}
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-emerald-400" />
              <h2 className="text-sm font-semibold text-slate-700">
                Transaction History
              </h2>
            </div>
            <span className="text-xs text-slate-400">Paginated view</span>
          </div>
          <SaleList refreshKey={refreshKey} />
        </div>
      </main>
    </div>
  );
}
