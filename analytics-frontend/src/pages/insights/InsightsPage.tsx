import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Brain,
  ChevronDown,
  ChevronUp,
  ThumbsDown,
  ThumbsUp,
  Minus,
} from "lucide-react";
import { salesApi } from "../../api/sales.api";
import type { Product, Sentiment } from "../../types/sale";

// ── Helpers ──────────────────────────────────────────────────────────────────

type SentimentKind = "positive" | "negative" | "neutral";

const KIND_CONFIG: Record<
  SentimentKind,
  { label: string; color: string; bar: string; icon: React.ReactNode }
> = {
  positive: {
    label: "Positive",
    color: "text-emerald-600",
    bar: "bg-emerald-400",
    icon: <ThumbsUp size={12} />,
  },
  negative: {
    label: "Negative",
    color: "text-red-500",
    bar: "bg-red-400",
    icon: <ThumbsDown size={12} />,
  },
  neutral: {
    label: "Neutral",
    color: "text-slate-500",
    bar: "bg-slate-300",
    icon: <Minus size={12} />,
  },
};

const BADGE: Record<SentimentKind, string> = {
  positive: "bg-emerald-100 text-emerald-700",
  negative: "bg-red-100 text-red-600",
  neutral: "bg-slate-100 text-slate-500",
};

function SentimentBadge({ kind }: { kind: SentimentKind }) {
  const cfg = KIND_CONFIG[kind];
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${BADGE[kind]}`}
    >
      {cfg.icon}
      {cfg.label}
    </span>
  );
}

// ── Product breakdown card ────────────────────────────────────────────────────

interface ProductCardProps {
  product: Product | undefined;
  productId: number;
  items: Sentiment[];
}

function ProductCard({ product, productId, items }: ProductCardProps) {
  const [open, setOpen] = useState(false);

  const counts = useMemo(() => {
    const c = { positive: 0, negative: 0, neutral: 0 };
    items.forEach((s) => {
      if (s.sentiment in c) c[s.sentiment as SentimentKind]++;
    });
    return c;
  }, [items]);

  const total = items.length;
  const dominantKind = (
    Object.entries(counts) as [SentimentKind, number][]
  ).reduce((a, b) => (b[1] > a[1] ? b : a))[0];

  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
      {/* Card header */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full text-left px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div
            className="h-10 w-10 rounded-xl flex items-center justify-center text-white text-xs font-bold shrink-0"
            style={{ background: "linear-gradient(135deg, #6366f1, #7c3aed)" }}
          >
            {(product?.name ?? String(productId)).slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">
              {product?.name ?? `Product #${productId}`}
            </p>
            <div className="flex items-center gap-2 mt-0.5">
              {product?.category && (
                <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full">
                  {product.category}
                </span>
              )}
              <span className="text-xs text-slate-400">
                {total} review{total !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Stacked distribution bar */}
          <div className="hidden sm:flex flex-col gap-1 items-end">
            <div className="flex h-2 w-32 rounded-full overflow-hidden gap-px">
              {(["positive", "negative", "neutral"] as SentimentKind[]).map(
                (k) =>
                  counts[k] > 0 ? (
                    <div
                      key={k}
                      className={KIND_CONFIG[k].bar}
                      style={{ width: `${pct(counts[k])}%` }}
                    />
                  ) : null,
              )}
            </div>
            <div className="flex gap-3 text-xs text-slate-400">
              {(["positive", "negative", "neutral"] as SentimentKind[]).map(
                (k) => (
                  <span key={k} className={KIND_CONFIG[k].color}>
                    {pct(counts[k])}%
                  </span>
                ),
              )}
            </div>
          </div>

          <SentimentBadge kind={dominantKind} />
          {open ? (
            <ChevronUp size={16} className="text-slate-400 shrink-0" />
          ) : (
            <ChevronDown size={16} className="text-slate-400 shrink-0" />
          )}
        </div>
      </button>

      {/* Expanded reviews */}
      {open && (
        <div className="border-t border-slate-50 divide-y divide-slate-50">
          {items.length === 0 ? (
            <p className="px-6 py-4 text-sm text-slate-400">No reviews yet.</p>
          ) : (
            items.map((s) => (
              <div key={s.id} className="px-6 py-4 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <SentimentBadge kind={s.sentiment as SentimentKind} />
                  <span className="text-xs text-slate-400">
                    {Math.round(s.confidence * 100)}% confidence
                  </span>
                </div>
                {s.rawText ? (
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {s.rawText}
                  </p>
                ) : (
                  <p className="text-sm text-slate-300 italic">
                    Review text not available.
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

// ── Overview stat pill ────────────────────────────────────────────────────────

function StatPill({
  kind,
  count,
  total,
}: {
  kind: SentimentKind;
  count: number;
  total: number;
}) {
  const cfg = KIND_CONFIG[kind];
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          {cfg.label}
        </p>
        <div className={`h-2 w-2 rounded-full ${cfg.bar}`} />
      </div>
      <div>
        <p className={`text-2xl font-bold tracking-tight ${cfg.color}`}>
          {count}
        </p>
        <p className="text-xs text-slate-400 mt-0.5">{pct}% of reviews</p>
      </div>
      <div className="h-1 rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${cfg.bar} opacity-70`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

type FilterKind = SentimentKind | "all";

export default function InsightsPage() {
  const navigate = useNavigate();
  const [sentiments, setSentiments] = useState<Sentiment[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterKind>("all");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [s, p] = await Promise.all([
          salesApi.getAllSentiments(),
          salesApi.getProducts(),
        ]);
        setSentiments(s);
        setProducts(p);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const productMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products],
  );

  const totals = useMemo(() => {
    const t = { positive: 0, negative: 0, neutral: 0 };
    sentiments.forEach((s) => {
      if (s.sentiment in t) t[s.sentiment as SentimentKind]++;
    });
    return t;
  }, [sentiments]);

  // group by product, applying sentiment filter to visible reviews but keeping all product groups visible
  const grouped = useMemo(() => {
    const map = new Map<number, Sentiment[]>();
    sentiments.forEach((s) => {
      if (!map.has(s.productId)) map.set(s.productId, []);
      map.get(s.productId)!.push(s);
    });

    return Array.from(map.entries())
      .map(([productId, items]) => ({
        productId,
        items:
          filter === "all"
            ? items
            : items.filter((s) => s.sentiment === filter),
        total: items.length,
      }))
      .filter((g) => filter === "all" || g.items.length > 0)
      .sort((a, b) => b.total - a.total);
  }, [sentiments, filter]);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Topbar */}
      <div className="bg-white border-b border-slate-100 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft size={16} />
            Dashboard
          </button>
          <div className="flex items-center gap-2">
            <Brain size={16} className="text-indigo-500" />
            <span className="text-sm font-bold text-slate-800">
              Sentiment Insights
            </span>
          </div>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-3">
            <div
              className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
              style={{ borderColor: "#6366f1 transparent #6366f1 #6366f1" }}
            />
            <p className="text-sm text-slate-400">Loading insights...</p>
          </div>
        ) : (
          <>
            {/* Overview stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-slate-100 p-5 flex flex-col gap-3">
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                  Total Analyzed
                </p>
                <p className="text-2xl font-bold text-slate-800 tracking-tight">
                  {sentiments.length}
                </p>
                <div className="h-1 rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full opacity-70"
                    style={{
                      width: "100%",
                      background: "linear-gradient(90deg, #6366f1, #7c3aed)",
                    }}
                  />
                </div>
              </div>
              {(["positive", "negative", "neutral"] as SentimentKind[]).map(
                (k) => (
                  <StatPill
                    key={k}
                    kind={k}
                    count={totals[k]}
                    total={sentiments.length}
                  />
                ),
              )}
            </div>

            {/* Filter tabs */}
            <div className="flex items-center gap-2 flex-wrap">
              {(
                ["all", "positive", "negative", "neutral"] as FilterKind[]
              ).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                    filter === f
                      ? "text-white"
                      : "bg-white border border-slate-200 text-slate-500 hover:bg-slate-50"
                  }`}
                  style={
                    filter === f
                      ? {
                          background:
                            "linear-gradient(135deg, #6366f1, #7c3aed)",
                        }
                      : undefined
                  }
                >
                  {f === "all"
                    ? "All Reviews"
                    : KIND_CONFIG[f as SentimentKind].label}
                </button>
              ))}
            </div>

            {/* Product cards */}
            {grouped.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3">
                <Brain size={32} className="text-slate-200" />
                <p className="text-sm text-slate-400">
                  No reviews analyzed yet.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {grouped.map(({ productId, items }) => (
                  <ProductCard
                    key={productId}
                    productId={productId}
                    product={productMap.get(productId)}
                    items={items}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
