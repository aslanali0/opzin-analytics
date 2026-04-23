import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Star, Send, CheckCircle2, AlertCircle, Lock } from "lucide-react";
import { salesApi } from "../../api/sales.api";

type PageState = "form" | "success" | "expired" | "error";

export default function SaleReviewPage() {
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token") ?? "";
  const saleId = Number(searchParams.get("saleId"));

  const [pageState, setPageState] = useState<PageState>("form");
  const [content, setContent] = useState("");
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) setPageState("error");
  }, [token]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return;

    setLoading(true);
    try {
      const res = await salesApi.submitReview(saleId, rating, content, token);

      if (res.status === 401 || res.status === 403) {
        // Token already used or invalid
        setPageState("expired");
        return;
      }

      if (!res.ok) throw new Error();

      setPageState("success");
    } catch {
      setPageState("error");
    } finally {
      setLoading(false);
    }
  };

  const displayRating = hovered || rating;
  const ratingLabels = [
    "",
    "Very Poor",
    "Poor",
    "Average",
    "Good",
    "Excellent",
  ];

  /* ---- Success State ---- */
  if (pageState === "success")
    return (
      <Centered>
        <div className="h-16 w-16 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 size={32} className="text-emerald-500" />
        </div>
        <h1 className="text-lg font-bold text-slate-800 mb-2">
          Review Submitted
        </h1>
        <p className="text-sm text-slate-400 text-center leading-relaxed">
          Thank you for your feedback. This link is no longer accessible as your
          review has been recorded.
        </p>
      </Centered>
    );

  /* ---- Expired / Already Used State ---- */
  if (pageState === "expired")
    return (
      <Centered>
        <div className="h-16 w-16 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto mb-5">
          <Lock size={30} className="text-amber-400" />
        </div>
        <h1 className="text-lg font-bold text-slate-800 mb-2">
          Link Expired or Invalid
        </h1>
        <p className="text-sm text-slate-400 text-center leading-relaxed">
          This review link has already been used or has expired. Please contact
          support if you believe this is an error.
        </p>
      </Centered>
    );

  /* ---- General Error / Missing Parameters ---- */
  if (pageState === "error")
    return (
      <Centered>
        <div className="h-16 w-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-5">
          <AlertCircle size={30} className="text-red-400" />
        </div>
        <h1 className="text-lg font-bold text-slate-800 mb-2">Invalid Link</h1>
        <p className="text-sm text-slate-400 text-center leading-relaxed">
          The link you followed is incorrect or incomplete. Please ensure you
          have copied the entire URL sent to you.
        </p>
      </Centered>
    );

  /* ---- Review Form ---- */
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Header Section */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="h-12 w-12 rounded-2xl flex items-center justify-center mb-4"
            style={{ background: "linear-gradient(135deg, #6366f1, #7c3aed)" }}
          >
            <Star size={22} className="text-white" />
          </div>
          <h1 className="text-xl font-bold text-slate-800">
            Rate Your Experience
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Order #{saleId} · Single-use secure link
          </p>
        </div>

        {/* Card Form */}
        <form
          onSubmit={onSubmit}
          className="bg-white rounded-2xl border border-slate-100 p-6 flex flex-col gap-6"
        >
          {/* Star Rating */}
          <div className="flex flex-col gap-3">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
              Overall Rating
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHovered(star)}
                  onMouseLeave={() => setHovered(0)}
                  className="transition-transform hover:scale-110 active:scale-95"
                >
                  <Star
                    size={32}
                    className="transition-colors"
                    fill={displayRating >= star ? "#f59e0b" : "transparent"}
                    stroke={displayRating >= star ? "#f59e0b" : "#cbd5e1"}
                    strokeWidth={1.5}
                  />
                </button>
              ))}
            </div>
            {rating > 0 && (
              <p className="text-sm font-semibold text-amber-500">
                {ratingLabels[rating]}
              </p>
            )}
          </div>

          {/* Comment Field */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
              Your Feedback
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Tell us about your experience..."
              rows={5}
              required
              className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition resize-none"
            />
            <p className="text-xs text-slate-400 text-right">
              {content.length} characters
            </p>
          </div>

          {/* Warning Message */}
          <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
            <Lock size={14} className="text-amber-400 mt-0.5 shrink-0" />
            <p className="text-xs text-amber-600 leading-relaxed">
              This link is for one-time use only. Once submitted, you will not
              be able to edit or resubmit your review.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || rating === 0}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ background: "linear-gradient(135deg, #6366f1, #7c3aed)" }}
          >
            <Send size={14} />
            {loading ? "Submitting..." : "Submit Review"}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-6">
          This secure page was generated exclusively for you.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Common centered layout wrapper                                    */
/* ------------------------------------------------------------------ */
function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl border border-slate-100 p-10 max-w-sm w-full flex flex-col items-center text-center">
        {children}
      </div>
    </div>
  );
}
