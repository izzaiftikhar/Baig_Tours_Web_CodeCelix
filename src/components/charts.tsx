"use client";

import { useState } from "react";
import { formatCompact } from "@/lib/utils";

/** Dependency-free SVG charts (no chart library needed). */

const W = 600;
const H = 260;
const PAD = { top: 16, right: 12, bottom: 28, left: 44 };

function niceMax(max: number): number {
  if (max <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(max)));
  const n = max / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * pow;
}

function Grid({ max, ticks = 4, format }: { max: number; ticks?: number; format: (n: number) => string }) {
  const innerH = H - PAD.top - PAD.bottom;
  return (
    <g>
      {Array.from({ length: ticks + 1 }, (_, i) => {
        const v = (max / ticks) * i;
        const y = PAD.top + innerH - (v / max) * innerH;
        return (
          <g key={i}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y} y2={y} stroke="#e2e8f0" strokeDasharray={i === 0 ? undefined : "3 3"} />
            <text x={PAD.left - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#94a3b8">
              {format(v)}
            </text>
          </g>
        );
      })}
    </g>
  );
}

export function BarChart({ data, color = "#25a38f", label = "Bookings" }: { data: { label: string; value: number }[]; color?: string; label?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = niceMax(Math.max(...data.map((d) => d.value), 0));
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const slot = innerW / data.length;
  const barW = Math.min(slot * 0.6, 34);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${label} bar chart`}>
      <Grid max={max} format={(n) => formatCompact(Math.round(n))} />
      {data.map((d, i) => {
        const h = (d.value / max) * innerH;
        const x = PAD.left + slot * i + (slot - barW) / 2;
        const y = PAD.top + innerH - h;
        return (
          <g key={d.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <rect x={PAD.left + slot * i} y={PAD.top} width={slot} height={innerH} fill="transparent" />
            <rect x={x} y={y} width={barW} height={Math.max(h, 0)} rx={4} fill={color} opacity={hover === null || hover === i ? 1 : 0.45} />
            <text x={x + barW / 2} y={H - 8} textAnchor="middle" fontSize="11" fill="#64748b">
              {d.label}
            </text>
            {hover === i && (
              <text x={x + barW / 2} y={Math.max(y - 6, 12)} textAnchor="middle" fontSize="12" fontWeight="600" fill="#0f172a">
                {d.value}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function LineChart({ data, color = "#186860", label = "Revenue" }: { data: { label: string; value: number }[]; color?: string; label?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = niceMax(Math.max(...data.map((d) => d.value), 0));
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const step = data.length > 1 ? innerW / (data.length - 1) : innerW;
  const pts = data.map((d, i) => ({ x: PAD.left + step * i, y: PAD.top + innerH - (d.value / max) * innerH, ...d }));
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const area = `${line} L${pts[pts.length - 1].x},${PAD.top + innerH} L${pts[0].x},${PAD.top + innerH} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${label} line chart`}>
      <Grid max={max} format={(n) => formatCompact(Math.round(n))} />
      <path d={area} fill={color} opacity={0.08} />
      <path d={line} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      {pts.map((p, i) => (
        <g key={p.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
          <rect x={p.x - step / 2} y={PAD.top} width={step} height={innerH} fill="transparent" />
          <circle cx={p.x} cy={p.y} r={hover === i ? 5 : 3} fill="#fff" stroke={color} strokeWidth={2} />
          <text x={p.x} y={H - 8} textAnchor="middle" fontSize="11" fill="#64748b">
            {p.label}
          </text>
          {hover === i && (
            <text x={p.x} y={Math.max(p.y - 10, 12)} textAnchor="middle" fontSize="12" fontWeight="600" fill="#0f172a">
              {formatCompact(p.value)}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

export function HBarChart({ data, color = "#46bfa8" }: { data: { label: string; value: number }[]; color?: string }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  if (data.length === 0) return <p className="py-8 text-center text-sm text-slate-400">No data yet.</p>;
  return (
    <ul className="space-y-3" aria-label="Popular destinations">
      {data.map((d) => (
        <li key={d.label}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="font-medium text-slate-700">{d.label}</span>
            <span className="text-slate-500">{d.value}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full" style={{ width: `${(d.value / max) * 100}%`, background: color }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
