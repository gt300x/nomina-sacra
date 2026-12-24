"use client";
import { useState } from "react";
import type { Row } from "@/lib/data";
import { CATEGORY_LABELS } from "@/lib/labels";

const W = 1000, LEFT = 210, FROM = -50, TO = 850, BIN = 25, STEP = 7.2, PER = 3;
const x = (y: number) => LEFT + ((y - FROM) / (TO - FROM)) * (W - LEFT - 10);

export function Timeline({ rows }: { rows: Row[] }) {
  const [tip, setTip] = useState<{ r: Row; x: number; y: number } | null>(null);
  const shown = rows.filter((r) => r.date !== "Undated" && r.year < TO);
  let top = 8;
  const bands = Object.entries(CATEGORY_LABELS).map(([cat, label]) => {
    const bins = new Map<number, Row[]>();
    for (const r of shown) if (r.cat === cat) {
      const b = Math.floor(r.year / BIN);
      bins.set(b, [...(bins.get(b) ?? []), r]);
    }
    const depth = Math.max(1, ...[...bins.values()].map((b) => Math.ceil(b.length / PER)));
    const h = Math.max(30, depth * STEP + 14);
    const base = top + h - 6;
    top += h;
    const dots = [...bins].flatMap(([b, list]) =>
      [...list].sort((a, c) => (a.status === "draft" ? 0 : 1) - (c.status === "draft" ? 0 : 1)).map((r, i) => ({
        r, cx: x(b * BIN) + 4 + (i % PER) * STEP, cy: base - 4 - Math.floor(i / PER) * STEP,
      })));
    return { cat, label, base, dots, n: dots.length };
  });
  const H = top + 28;
  return (
    <figure className="timeline">
      <div className="key"><span><i className="dot on" />Draft translation here</span><span><i className="dot" />Everything else</span></div>
      <div className="scroll" tabIndex={0} role="region" aria-label="Timeline, scrolls sideways">
        <div className="plot">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Every text found, by kind and by date. The same texts are listed on the Texts page.">
            {[0, 200, 400, 600, 800].map((y) => (
              <g key={y}><line x1={x(y)} x2={x(y)} y1={0} y2={top} className="grid" />
                <text x={x(y)} y={top + 18} textAnchor="middle">{y === 0 ? "1 CE" : y}</text></g>
            ))}
            {bands.map((b) => (
              <g key={b.cat}>
                <line x1={0} x2={W} y1={b.base + 3} y2={b.base + 3} className="rule" />
                <text x={0} y={b.base - 4} className="lab">{b.label}<tspan className="n" dx="7">{b.n}</tspan></text>
                {b.dots.map(({ r, cx, cy }) => (
                  <a key={r.id} href={`/texts/${r.id}`} tabIndex={-1}
                    onMouseEnter={() => setTip({ r, x: cx, y: cy })} onMouseLeave={() => setTip(null)}>
                    <rect x={cx - STEP / 2} y={cy - STEP / 2} width={STEP} height={STEP} fill="transparent" />
                    <circle cx={cx} cy={cy} r={2.9} className={r.status === "draft" ? "on" : ""} />
                  </a>
                ))}
              </g>
            ))}
          </svg>
          {tip && (
            <div className="tip" style={{ left: `${Math.min(80, Math.max(12, (tip.x / W) * 100))}%`, top: `${(tip.y / H) * 100}%` }}>
              <strong>{tip.r.title}</strong><span>{tip.r.date}, {tip.r.place}</span>
            </div>
          )}
        </div>
      </div>
      {rows.length > shown.length && <figcaption className="fine">{rows.length - shown.length} texts that are undated or later than {TO} CE are not drawn.</figcaption>}
    </figure>
  );
}
