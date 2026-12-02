"use client";

// Pie chart of each technology's share of total cell capacity. Technology
// is a nominal category (identity, not rank) with a small, fixed set of
// values, so each gets its own color slot from the app's categorical
// palette (globals.css --chart-1..4) assigned by stable array order, never
// by value -- re-sorting the input never repaints an existing slice.
// Capped at 4 slots: a 5th technology would need to fold into "Other"
// rather than add a 5th hue (see the comment on --chart-1 in globals.css).

import { useState } from "react";

export interface TechnologyShare {
  technology: string;
  capacityMw: number;
}

const SLOT_VARS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];

const SIZE = 260;
const CENTER = SIZE / 2;
const RADIUS = 110;
const LABEL_RADIUS = RADIUS * 0.68;

function formatMw(value: number): string {
  return value.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

function polarPoint(angle: number, radius: number): [number, number] {
  const rad = (angle - 90) * (Math.PI / 180);
  return [CENTER + radius * Math.cos(rad), CENTER + radius * Math.sin(rad)];
}

export function TechnologyShareChart({ data }: { data: TechnologyShare[] }) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const total = data.reduce((sum, d) => sum + d.capacityMw, 0);
  if (total <= 0) {
    return <p className="py-8 text-center text-sm text-muted">No capacity data yet.</p>;
  }

  const slices = data.reduce<Array<TechnologyShare & { share: number; startAngle: number; endAngle: number; color: string }>>(
    (acc, d, i) => {
      const share = d.capacityMw / total;
      const startAngle = acc.length > 0 ? acc[acc.length - 1].endAngle : 0;
      const endAngle = startAngle + share * 360;
      acc.push({ ...d, share, startAngle, endAngle, color: SLOT_VARS[i % SLOT_VARS.length] });
      return acc;
    },
    []
  );

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="mx-auto w-full max-w-[260px] shrink-0"
        role="img"
        aria-label="Technology share of total cell capacity"
      >
        {slices.map((s, i) => {
          const isFullCircle = s.share >= 0.9995;
          const [x1, y1] = polarPoint(s.startAngle, RADIUS);
          const [x2, y2] = polarPoint(s.endAngle, RADIUS);
          const largeArc = s.endAngle - s.startAngle > 180 ? 1 : 0;
          const d = isFullCircle
            ? `M ${CENTER - RADIUS} ${CENTER} A ${RADIUS} ${RADIUS} 0 1 1 ${CENTER + RADIUS} ${CENTER} A ${RADIUS} ${RADIUS} 0 1 1 ${CENTER - RADIUS} ${CENTER} Z`
            : `M ${CENTER} ${CENTER} L ${x1} ${y1} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${x2} ${y2} Z`;

          const midAngle = (s.startAngle + s.endAngle) / 2;
          const [lx, ly] = polarPoint(midAngle, LABEL_RADIUS);
          const showLabel = s.share >= 0.08;

          return (
            <g key={s.technology}>
              <path
                d={d}
                fill={s.color}
                stroke="var(--surface)"
                strokeWidth={2}
                opacity={hoverIndex === null || hoverIndex === i ? 1 : 0.55}
                onPointerEnter={() => setHoverIndex(i)}
                onPointerLeave={() => setHoverIndex(null)}
                onFocus={() => setHoverIndex(i)}
                onBlur={() => setHoverIndex(null)}
                tabIndex={0}
                role="button"
                aria-label={`${s.technology}: ${formatMw(s.capacityMw)} MW, ${(s.share * 100).toFixed(1)}%`}
              >
                <title>
                  {s.technology}: {formatMw(s.capacityMw)} MW ({(s.share * 100).toFixed(1)}%)
                </title>
              </path>
              {showLabel && (
                <text
                  x={lx}
                  y={ly}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={12}
                  fontWeight={600}
                  fill="#ffffff"
                  pointerEvents="none"
                >
                  {(s.share * 100).toFixed(0)}%
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <div className="flex flex-1 flex-col gap-2">
        {slices.map((s, i) => (
          <button
            key={s.technology}
            type="button"
            onPointerEnter={() => setHoverIndex(i)}
            onPointerLeave={() => setHoverIndex(null)}
            onFocus={() => setHoverIndex(i)}
            onBlur={() => setHoverIndex(null)}
            className={`flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-left text-sm transition-colors ${
              hoverIndex === i ? "bg-background" : ""
            }`}
          >
            <span className="flex items-center gap-2 text-foreground">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
              {s.technology}
            </span>
            <span className="shrink-0 text-muted">
              {formatMw(s.capacityMw)} MW · {(s.share * 100).toFixed(1)}%
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
