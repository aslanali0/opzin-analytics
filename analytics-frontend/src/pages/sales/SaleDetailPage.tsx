import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ShoppingBag,
  User,
  Calendar,
  CreditCard,
  StarIcon,
  Hash,
  UserCog,
  CheckCircle2,
  AlertCircle,
  Brain,
} from "lucide-react";
import { salesApi } from "../../api/sales.api";
import type { Sale, Sentiment } from "../../types/sale";

const SENTIMENT_STYLES = {
  positive: {
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    text: "text-emerald-700",
    dot: "bg-emerald-400",
    label: "Positive",
  },
  negative: {
    bg: "bg-red-50",
    border: "border-red-200",
    text: "text-red-700",
    dot: "bg-red-400",
    label: "Negative",
  },
  neutral: {
    bg: "bg-slate-50",
    border: "border-slate-200",
    text: "text-slate-600",
    dot: "bg-slate-400",
    label: "Neutral",
  },
};

function InfoRow({
  icon,
  label,
  value,
  accent = false,
}: {
  icon?: React.ReactNode;
  label?: string;
  value?: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
      <div className="flex items-center gap-2 text-sm text-slate-400">
        {icon}
        {label}
      </div>
      <span
        className={`text-sm font-semibold ${
          accent ? "text-emerald-600" : "text-slate-800"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

export default function SaleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [sale, setSale] = useState<Sale | null>(null);
  const [sentiment, setSentiment] = useState<Sentiment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      setError(false);
      try {
        const data = await salesApi.getSaleById(Number(id));
        setSale(data);
        console.log(data.hasReview);
        if (data.hasReview) {
          const results = await salesApi.getSentimentsBySale(Number(id));
          setSentiment(results[0] ?? null);
          console.log(results);
        }
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    console.log(id);
    if (id) fetch();
  }, [id]);

  if (loading)
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3">
        <div
          className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
          style={{ borderColor: "#6366f1 transparent #6366f1 #6366f1" }}
        />
        <p className="text-sm text-slate-400">Loading sale details...</p>
      </div>
    );

  if (error || !sale)
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-4">
        <div className="h-14 w-14 rounded-2xl bg-red-50 flex items-center justify-center">
          <AlertCircle size={26} className="text-red-400" />
        </div>
        <p className="text-sm font-semibold text-slate-600">
          Sale not found or an error occurred.
        </p>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white"
          style={{ background: "linear-gradient(135deg, #6366f1, #7c3aed)" }}
        >
          <ArrowLeft size={15} />
          Go Back
        </button>
      </div>
    );

  const formattedDate = sale.createdAt
    ? new Date(sale.createdAt).toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "—";

  const formattedTime = sale.createdAt
    ? new Date(sale.createdAt).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const sentimentStyle = sentiment
    ? (SENTIMENT_STYLES[sentiment.sentiment] ?? SENTIMENT_STYLES.neutral)
    : null;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Topbar */}
      <div className="bg-white border-b border-slate-100 px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft size={16} />
            Back to Sales
          </button>

          <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
            Transaction #{sale.id}
          </span>
        </div>
      </div>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-5">
        {/* Main Status Card */}
        <div
          className="rounded-2xl p-6 text-white"
          style={{ background: "linear-gradient(135deg, #6366f1, #7c3aed)" }}
        >
          <div className="flex items-start justify-between mb-6">
            <div className="h-12 w-12 rounded-xl bg-white/20 flex items-center justify-center">
              <ShoppingBag size={22} className="text-white" />
            </div>
            <div className="flex items-center gap-1.5 bg-white/20 px-3 py-1.5 rounded-full">
              <CheckCircle2 size={13} />
              <span className="text-xs font-semibold">Completed</span>
            </div>
          </div>

          <p className="text-white/60 text-xs font-semibold uppercase tracking-widest mb-1">
            Total Amount
          </p>
          <p className="text-4xl font-bold tracking-tight mb-4">
            ${sale.totalAmount?.toLocaleString("en-US")}
          </p>

          <div className="flex items-center gap-4 text-white/70 text-xs">
            <span className="flex items-center gap-1">
              <Calendar size={12} />
              {formattedDate}
            </span>
            {formattedTime && <span>{formattedTime}</span>}
          </div>
        </div>

        {/* Transaction Details */}
        <div className="bg-white rounded-2xl border border-slate-100 px-6 py-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 py-4 border-b border-slate-50">
            Transaction Details
          </p>
          <InfoRow
            icon={<Hash size={14} />}
            label="Transaction ID"
            value={`#${sale.id}`}
          />
          <InfoRow
            icon={<User size={14} />}
            label="Customer"
            value={sale.customerName || `Customer #${sale.customerId}` || "—"}
          />
          <InfoRow
            icon={<Hash size={14} />}
            label="Customer ID"
            value={sale.customerId ?? "—"}
          />
          <InfoRow
            icon={<UserCog size={14} />}
            label="Processed By"
            value={sale.processedBy || "System"}
          />
          <InfoRow
            icon={<Calendar size={14} />}
            label="Date"
            value={formattedDate}
          />
          <InfoRow
            icon={<CreditCard size={14} />}
            label="Amount"
            value={`$${sale.totalAmount?.toLocaleString("en-US")}`}
            accent
          />
        </div>

        {/* Review Section */}
        {!sale.reviewContent ? (
          <div className="bg-white rounded-2xl border border-slate-100 px-6 py-2">
            <InfoRow
              label="Review link for customer"
              value={
                <a
                  className="text-blue-600"
                  href={`http://localhost:5173/review?token=${sale.reviewToken}&&saleId=${sale.id}`}
                >
                  http://localhost:5173/review?token=
                  {String(sale.reviewToken)}
                  &&saleId=
                  {String(sale.id)}
                </a>
              }
            />
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-100 px-6 py-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 py-4 border-b border-slate-50">
              Review
            </p>
            <InfoRow
              icon={<StarIcon size={14} />}
              label="Rating"
              value={String(sale.reviewRating ?? "—") + "/5"}
            />
            <div className="text-sm text-slate-600 p-2 mt-1">
              {String(sale.reviewContent)}
            </div>
          </div>
        )}

        {/* Sentiment Card — only shown when review exists and analysis is available */}
        {sentiment && sentimentStyle && (
          <div
            className={`rounded-2xl border px-6 py-4 ${sentimentStyle.bg} ${sentimentStyle.border}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Brain size={15} className={sentimentStyle.text} />
                <p
                  className={`text-xs font-semibold uppercase tracking-widest ${sentimentStyle.text}`}
                >
                  AI Sentiment
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <div className={`h-2 w-2 rounded-full ${sentimentStyle.dot}`} />
                <span className={`text-sm font-bold ${sentimentStyle.text}`}>
                  {sentimentStyle.label}
                </span>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex-1 h-1.5 rounded-full bg-white/60">
                <div
                  className={`h-full rounded-full ${sentimentStyle.dot}`}
                  style={{
                    width: `${Math.round(sentiment.confidence * 100)}%`,
                  }}
                />
              </div>
              <span className={`text-xs font-semibold ${sentimentStyle.text}`}>
                {Math.round(sentiment.confidence * 100)}% confidence
              </span>
            </div>
            <p className={`text-xs mt-2 ${sentimentStyle.text} opacity-60`}>
              Analyzed by {sentiment.model}
            </p>
          </div>
        )}

        <button
          onClick={() => navigate(-1)}
          className="w-full py-3 rounded-xl text-sm font-semibold text-slate-500 bg-white border border-slate-200 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
        >
          <ArrowLeft size={15} />
          Return to Sales List
        </button>
      </main>
    </div>
  );
}
