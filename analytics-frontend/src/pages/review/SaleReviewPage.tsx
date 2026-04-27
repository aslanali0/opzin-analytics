import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { salesApi } from "../../api/sales.api";

type PageState = "form" | "success" | "expired" | "error";

const ratingLabels = ["", "Very Poor", "Poor", "Average", "Good", "Excellent"];

function StarIcon({ filled, size = 32 }: { filled: boolean; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} style={{ display: "block" }}>
      <path
        d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
        fill={filled ? "var(--warn)" : "transparent"}
        stroke={filled ? "var(--warn)" : "var(--line-strong)"}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StatusCard({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div style={{
      minHeight: "100dvh",
      background: "var(--bg)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px 16px",
    }}>
      <div style={{
        background: "var(--surface)",
        border: "1px solid var(--line)",
        borderRadius: "var(--radius-lg)",
        padding: "40px 36px",
        maxWidth: 380,
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 12,
        textAlign: "center",
        boxShadow: "var(--shadow-md)",
      }}>
        {icon}
        <div style={{ fontSize: 17, fontWeight: 600, color: "var(--ink)", marginTop: 4 }}>{title}</div>
        <div style={{ fontSize: 13.5, color: "var(--muted)", lineHeight: 1.6 }}>{body}</div>
      </div>
    </div>
  );
}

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
      if (res.status === 401 || res.status === 403) { setPageState("expired"); return; }
      if (!res.ok) throw new Error();
      setPageState("success");
    } catch {
      setPageState("error");
    } finally {
      setLoading(false);
    }
  };

  const displayRating = hovered || rating;

  if (pageState === "success")
    return (
      <StatusCard
        icon={
          <div style={{ width: 56, height: 56, borderRadius: "var(--radius)", background: "color-mix(in oklab, var(--pos) 12%, transparent)", display: "grid", placeItems: "center" }}>
            <svg viewBox="0 0 24 24" width={26} height={26}><path d="M4 12l5 5L20 6" stroke="var(--pos)" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        }
        title="Review Submitted"
        body="Thank you for your feedback. This link is no longer accessible as your review has been recorded."
      />
    );

  if (pageState === "expired")
    return (
      <StatusCard
        icon={
          <div style={{ width: 56, height: 56, borderRadius: "var(--radius)", background: "color-mix(in oklab, var(--warn) 12%, transparent)", display: "grid", placeItems: "center" }}>
            <svg viewBox="0 0 24 24" width={26} height={26}><path d="M12 3l8 4v6c0 5-3.5 7.5-8 8-4.5-.5-8-3-8-8V7z" stroke="var(--warn)" strokeWidth={1.8} fill="none" strokeLinejoin="round" /><path d="M12 8v4M12 16h.01" stroke="var(--warn)" strokeWidth={1.8} strokeLinecap="round" /></svg>
          </div>
        }
        title="Link Expired or Already Used"
        body="This review link has already been used or has expired. Please contact support if you believe this is an error."
      />
    );

  if (pageState === "error")
    return (
      <StatusCard
        icon={
          <div style={{ width: 56, height: 56, borderRadius: "var(--radius)", background: "color-mix(in oklab, var(--neg) 12%, transparent)", display: "grid", placeItems: "center" }}>
            <svg viewBox="0 0 24 24" width={26} height={26}><circle cx="12" cy="12" r="9" stroke="var(--neg)" strokeWidth={1.8} fill="none" /><path d="M12 8v4M12 16h.01" stroke="var(--neg)" strokeWidth={1.8} strokeLinecap="round" /></svg>
          </div>
        }
        title="Invalid Link"
        body="The link you followed is incorrect or incomplete. Please ensure you have copied the entire URL."
      />
    );

  return (
    <div style={{
      minHeight: "100dvh",
      background: "var(--bg)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "32px 16px",
    }}>
      <div style={{ width: "100%", maxWidth: 440 }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{
            width: 48, height: 48, borderRadius: "var(--radius)",
            background: "var(--accent)",
            display: "grid", placeItems: "center",
            margin: "0 auto 14px",
          }}>
            <svg viewBox="0 0 24 24" width={22} height={22}><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="white" stroke="white" strokeWidth={1} strokeLinejoin="round" /></svg>
          </div>
          <div style={{ fontSize: 20, fontWeight: 600, color: "var(--ink)" }}>Rate Your Experience</div>
          <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>
            Order #{saleId} · Single-use secure link
          </div>
        </div>

        {/* Form card */}
        <form onSubmit={onSubmit} style={{
          background: "var(--surface)",
          border: "1px solid var(--line)",
          borderRadius: "var(--radius-lg)",
          padding: 24,
          display: "flex",
          flexDirection: "column",
          gap: 20,
          boxShadow: "var(--shadow-md)",
        }}>
          {/* Star rating */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Overall Rating
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHovered(star)}
                  onMouseLeave={() => setHovered(0)}
                  style={{ background: "none", border: "none", padding: 0, cursor: "pointer", transition: "transform 0.1s", transform: displayRating >= star ? "scale(1.1)" : "scale(1)" }}
                >
                  <StarIcon filled={displayRating >= star} />
                </button>
              ))}
            </div>
            {rating > 0 && (
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--warn)" }}>
                {ratingLabels[rating]}
              </div>
            )}
          </div>

          {/* Feedback */}
          <div className="field">
            <label>Your Feedback</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Tell us about your experience…"
              rows={5}
              required
              style={{
                width: "100%",
                padding: "10px 12px",
                border: "1px solid var(--line-strong)",
                borderRadius: "var(--radius)",
                background: "var(--surface)",
                color: "var(--ink)",
                fontSize: 13,
                fontFamily: "inherit",
                lineHeight: 1.5,
                resize: "vertical",
                outline: "none",
                transition: "border-color 0.1s",
                boxSizing: "border-box",
              }}
              onFocus={(e) => (e.target.style.borderColor = "var(--accent-2)")}
              onBlur={(e) => (e.target.style.borderColor = "var(--line-strong)")}
            />
            <div style={{ fontSize: 11.5, color: "var(--muted-2)", textAlign: "right" }}>
              {content.length} characters
            </div>
          </div>

          {/* One-time warning */}
          <div style={{
            display: "flex",
            gap: 10,
            padding: "10px 14px",
            background: "color-mix(in oklab, var(--warn) 8%, transparent)",
            border: "1px solid color-mix(in oklab, var(--warn) 20%, transparent)",
            borderRadius: "var(--radius)",
          }}>
            <svg viewBox="0 0 24 24" width={14} height={14} style={{ flexShrink: 0, marginTop: 2 }}>
              <path d="M12 3l8 4v6c0 5-3.5 7.5-8 8-4.5-.5-8-3-8-8V7z" stroke="var(--warn)" strokeWidth={1.8} fill="none" strokeLinejoin="round" />
            </svg>
            <p style={{ fontSize: 12, color: "var(--warn)", lineHeight: 1.5, margin: 0 }}>
              This link is for one-time use only. Once submitted, you will not be able to edit or resubmit your review.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || rating === 0}
            className="btn btn-primary"
            style={{ width: "100%", justifyContent: "center", height: 42, fontSize: 14, opacity: loading || rating === 0 ? 0.5 : 1 }}
          >
            {loading ? "Submitting…" : "Submit Review"}
          </button>
        </form>

        <div style={{ textAlign: "center", fontSize: 12, color: "var(--muted-2)", marginTop: 18 }}>
          This secure page was generated exclusively for you.
        </div>
      </div>
    </div>
  );
}
