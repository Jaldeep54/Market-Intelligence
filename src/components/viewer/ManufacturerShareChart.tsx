"use client";

// Ranked horizontal bars for each manufacturer's share of total cell
// capacity (aggregated across technologies). Manufacturer is a nominal
// category with 20+ possible values -- too many for a pie's identity
// channel to carry (see dataviz skill: >6 parts -> ranked bars, not a
// pie/donut) -- so every bar takes the same slot-1 hue (one series; no
// legend box needed) and the long tail folds into one "Other" bar.

import { useState } from "react";
import type { ManufacturerShare } from "@/lib/data/cellCapacity";

const TOP_N = 10;

function formatMw(value: number): string {
  return value.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

export function ManufacturerShareChart({ data }: { data: ManufacturerShare[] }) {
  const [hovered, setHovered] = useState<string | null>(null);

  const total = data.reduce((sum, d) => sum + d.capacityMw, 0);
  if (total <= 0) {
    return <p className="py-8 text-center text-sm text-muted">No capacity data yet.</p>;
  }

  const top = data.slice(0, TOP_N);
  const rest = data.slice(TOP_N);
  const otherMw = rest.reduce((sum, d) => sum + d.capacityMw, 0);

  const bars = [
    ...top.map((d) => ({ ...d, isOther: false })),
    ...(otherMw > 0 ? [{ manufacturer: `Other (${rest.length})`, capacityMw: otherMw, isOther: true }] : []),
  ];

  const maxMw = Math.max(...bars.map((b) => b.capacityMw));

  return (
    <div className="flex flex-col gap-3">
      {bars.map((bar) => {
        const share = bar.capacityMw / total;
        const widthPct = Math.max((bar.capacityMw / maxMw) * 100, 1.5);
        const isHovered = hovered === bar.manufacturer;

        return (
          <div
            key={bar.manufacturer}
            className="flex flex-col gap-1"
            onPointerEnter={() => setHovered(bar.manufacturer)}
            onPointerLeave={() => setHovered(null)}
          >
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span
                className={`truncate ${bar.isOther ? "text-muted italic" : "text-foreground font-medium"}`}
                title={bar.manufacturer}
              >
                {bar.manufacturer}
              </span>
              <span className="shrink-0 text-xs text-muted">
                {formatMw(bar.capacityMw)} MW · {(share * 100).toFixed(1)}%
              </span>
            </div>
            <div className="h-5 w-full overflow-hidden rounded-sm bg-border/50">
              <div
                className="h-full transition-[width,opacity] duration-150"
                style={{
                  width: `${widthPct}%`,
                  backgroundColor: bar.isOther ? "var(--muted)" : "var(--chart-1)",
                  opacity: hovered === null || isHovered ? 1 : 0.6,
                  borderRadius: "0 4px 4px 0",
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
