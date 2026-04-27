import React, { useEffect, useRef, useState } from "react";
import type { CurrencyCode } from "../../types";
import { fmtMoneyExact } from "../../lib/format";

function buildPath(points: { x: number; y: number }[], smooth = true): string {
  if (points.length === 0) return "";
  if (!smooth)
    return points
      .map((p, i) => (i === 0 ? "M" : "L") + p.x + " " + p.y)
      .join(" ");
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const p0 = points[i - 1],
      p1 = points[i];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

interface SparklineProps {
  values: number[];
  width?: number;
  height?: number;
  color?: string;
}
export function Sparkline({
  values,
  width = 120,
  height = 36,
  color = "var(--pos)",
}: SparklineProps) {
  if (!values || values.length === 0) return null;
  const min = Math.min(...values),
    max = Math.max(...values),
    pad = 4;
  const points = values.map((v, i) => ({
    x: pad + (i / (values.length - 1)) * (width - pad * 2),
    y: height - pad - ((v - min) / Math.max(1, max - min)) * (height - pad * 2),
  }));
  const line = buildPath(points);
  const area = `${line} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;
  const last = points[points.length - 1];
  const id = "sparkfill-" + color.replace(/[^a-z]/gi, "");
  return (
    <svg
      className="spark"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      width={width}
      height={height}
    >
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.18" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx={last.x} cy={last.y} r="3" fill={color} />
    </svg>
  );
}

interface RevenueChartProps {
  series: { date: Date; total: number }[];
  currency: CurrencyCode;
  locale: string;
  height?: number;
}
interface Hover {
  idx: number;
  x: number;
  y: number;
}

export function RevenueChart({
  series,
  currency,
  locale,
  height = 260,
}: RevenueChartProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(800);
  const [hover, setHover] = useState<Hover | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const padL = 44,
    padR = 16,
    padT = 18,
    padB = 28;
  const W = Math.max(320, w);
  const innerW = W - padL - padR;
  const innerH = height - padT - padB;

  const max = Math.max(...series.map((d) => d.total)) * 1.15;
  const xs = (i: number) =>
    padL +
    (series.length === 1 ? innerW / 2 : (i / (series.length - 1)) * innerW);
  const ys = (v: number) => padT + innerH - (v / max) * innerH;
  const pts = series.map((d, i) => ({ x: xs(i), y: ys(d.total) }));
  const line = buildPath(pts);
  const area = `${line} L ${pts[pts.length - 1].x} ${padT + innerH} L ${pts[0].x} ${padT + innerH} Z`;
  const ticks = 4;
  const tickVals = Array.from(
    { length: ticks + 1 },
    (_, i) => (max / ticks) * i,
  );
  const xTickIdx = series
    .map((_, i) => i)
    .filter((i) => i === 0 || i === series.length - 1 || i % 5 === 0);

  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const idx = Math.max(
      0,
      Math.min(
        series.length - 1,
        Math.round(((x - padL) / innerW) * (series.length - 1)),
      ),
    );
    setHover({ idx, x: xs(idx), y: ys(series[idx].total) });
  };

  return (
    <div
      ref={wrapRef}
      className="chart-wrap"
      onMouseLeave={() => setHover(null)}
    >
      <svg
        width={W}
        height={height}
        onMouseMove={onMove}
        style={{ display: "block" }}
      >
        <defs>
          <linearGradient id="grossfill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--pos)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--pos)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {tickVals.map((v, i) => (
          <g key={i}>
            <line
              x1={padL}
              x2={W - padR}
              y1={ys(v)}
              y2={ys(v)}
              stroke="var(--line)"
              strokeDasharray={i === 0 ? "0" : "2 4"}
            />
            <text
              x={padL - 8}
              y={ys(v) + 4}
              fontSize="10.5"
              fill="var(--muted)"
              textAnchor="end"
              fontFamily="JetBrains Mono"
            >
              {v >= 1000 ? (v / 1000).toFixed(1) + "k" : v.toFixed(0)}
            </text>
          </g>
        ))}
        {xTickIdx.map((i) => (
          <text
            key={i}
            x={xs(i)}
            y={height - 8}
            fontSize="10.5"
            fill="var(--muted)"
            textAnchor="middle"
          >
            {series[i].date.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </text>
        ))}
        <path d={area} fill="url(#grossfill)" />
        <path
          d={line}
          fill="none"
          stroke="var(--pos)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {hover && (
          <g>
            <line
              x1={hover.x}
              x2={hover.x}
              y1={padT}
              y2={padT + innerH}
              stroke="var(--ink)"
              strokeOpacity="0.18"
            />
            <circle
              cx={hover.x}
              cy={hover.y}
              r="4"
              fill="var(--surface)"
              stroke="var(--pos)"
              strokeWidth="1.8"
            />
          </g>
        )}
      </svg>
      {hover && (
        <div
          className="tooltip on"
          style={{ left: hover.x, top: hover.y - 12 }}
        >
          <div className="tt-label">
            {series[hover.idx].date.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </div>
          <div className="tt-val">
            {fmtMoneyExact(series[hover.idx].total, currency, locale)}
          </div>
        </div>
      )}
    </div>
  );
}

interface DonutProps {
  items: { pct: number }[];
  size?: number;
}
export function Donut({ items, size = 132 }: DonutProps) {
  const total = items.reduce((s, x) => s + x.pct, 0);
  const r = size / 2 - 14,
    cx = size / 2,
    cy = size / 2,
    C = 2 * Math.PI * r;
  let acc = 0;
  const palette = [
    "var(--accent-2)",
    "var(--ink-2)",
    "var(--warn)",
    "var(--muted)",
    "var(--line-strong)",
    "var(--neg)",
  ];
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="var(--line)"
        strokeWidth="14"
      />
      {items.map((it, i) => {
        const len = (it.pct / total) * C;
        const off = -acc;
        acc += len;
        return (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={palette[i % palette.length]}
            strokeWidth="14"
            strokeDasharray={`${len} ${C - len}`}
            strokeDashoffset={off}
            transform={`rotate(-90 ${cx} ${cy})`}
          />
        );
      })}
    </svg>
  );
}

export function Heatmap({ data }: { data: number[][] }) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const max = Math.max(...data.flat());
  return (
    <div style={{ display: "flex", gap: 10 }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 3,
          paddingTop: 14,
          fontSize: 10.5,
          color: "var(--muted)",
          fontFamily: "JetBrains Mono",
        }}
      >
        {days.map((d) => (
          <div key={d} style={{ height: 14, lineHeight: "14px" }}>
            {d}
          </div>
        ))}
      </div>
      <div style={{ flex: 1 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(24, 1fr)",
            gap: 3,
            marginBottom: 6,
            fontSize: 10,
            color: "var(--muted)",
            fontFamily: "JetBrains Mono",
          }}
        >
          {Array.from({ length: 24 }, (_, h) => (
            <div
              key={h}
              style={{
                textAlign: "center",
                visibility: h % 4 === 0 ? "visible" : "hidden",
              }}
            >
              {h}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {data.map((row, di) => (
            <div
              key={di}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(24, 1fr)",
                gap: 3,
              }}
            >
              {row.map((v, hi) => {
                const t = max ? v / max : 0;
                const bg =
                  t === 0
                    ? "var(--surface-2)"
                    : `color-mix(in oklab, var(--accent-2) ${Math.round(t * 100)}%, var(--surface))`;
                return (
                  <div
                    key={hi}
                    title={`${days[di]} ${hi}:00 — ${v} sales`}
                    style={{
                      background: bg,
                      aspectRatio: "1 / 1",
                      borderRadius: 3,
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
