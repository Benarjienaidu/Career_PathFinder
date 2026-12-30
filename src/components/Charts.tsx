"use client";

import React from "react";

export function SkillRadarChart({
  items,
}: {
  items: { label: string; value: number; target: number }[];
}) {
  const size = 300;
  const cx = size / 2;
  const cy = size / 2;
  const rMax = 98;
  const n = items.length;
  const angle = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;
  const pt = (val: number, i: number): [number, number] => {
    const r = (Math.max(0, Math.min(5, val)) / 5) * rMax;
    return [cx + r * Math.cos(angle(i)), cy + r * Math.sin(angle(i))];
  };
  const poly = (vals: number[]) => vals.map((v, i) => pt(v, i).map((c) => c.toFixed(1)).join(",")).join(" ");

  return (
    <div>
      <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto block w-full max-w-[320px]">
        {[1, 2, 3, 4, 5].map((lvl) => (
          <polygon
            key={lvl}
            points={poly(items.map(() => lvl))}
            fill="none"
            stroke={lvl === 5 ? "#cbd5e1" : "#e2e8f0"}
          />
        ))}
        {items.map((it, i) => {
          const [x, y] = pt(5, i);
          const [lx, ly] = pt(6.2, i);
          return (
            <g key={it.label}>
              <line x1={cx} y1={cy} x2={x} y2={y} stroke="#e2e8f0" />
              <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fontSize="10" fontWeight="700" fill="#334155">
                {it.label}
              </text>
            </g>
          );
        })}
        <polygon points={poly(items.map((i) => i.target))} fill="rgba(5,150,105,0.08)" stroke="#059669" strokeWidth="2" strokeDasharray="5,4" />
        <polygon points={poly(items.map((i) => i.value))} fill="rgba(79,70,229,0.22)" stroke="#4f46e5" strokeWidth="2.4" />
        {items.map((it, i) => {
          const [x, y] = pt(it.value, i);
          return <circle key={it.label} cx={x} cy={y} r="4" fill="#4f46e5" stroke="#fff" strokeWidth="1.5" />;
        })}
      </svg>
      <div className="mt-2 flex justify-center gap-4 text-[11px] font-bold text-slate-600">
        <span className="inline-flex items-center gap-1.5"><i className="inline-block h-2.5 w-2.5 rounded-sm bg-indigo-600" />Your Skills</span>
        <span className="inline-flex items-center gap-1.5"><i className="inline-block h-2.5 w-2.5 rounded-sm bg-emerald-600" />Target Benchmark</span>
      </div>
    </div>
  );
}

export function ConfusionMatrixChart({ matrix, labels }: { matrix: number[][]; labels: string[] }) {
  const maxVal = Math.max(1, ...matrix.flat());
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-center text-[10px]">
        <thead>
          <tr>
            <th />
            {labels.map((l) => (
              <th key={l} className="px-1 py-1 font-bold text-slate-500" title={l}>{l.slice(0, 5)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, r) => (
            <tr key={labels[r]}>
              <th className="whitespace-nowrap pr-2 text-left font-bold text-slate-500" title={labels[r]}>
                {labels[r].slice(0, 9)}
              </th>
              {row.map((val, c) => {
                const alpha = val === 0 ? 0.03 : 0.16 + (val / maxVal) * 0.8;
                const bg = r === c ? `rgba(79,70,229,${alpha.toFixed(2)})` : `rgba(225,29,72,${(val === 0 ? 0 : alpha * 0.7).toFixed(2)})`;
                return (
                  <td
                    key={c}
                    style={{ background: bg, color: alpha > 0.55 && val > 0 ? "#fff" : "#334155" }}
                    className="min-w-[26px] rounded border border-white py-1 font-bold"
                  >
                    {val || "·"}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DAGGraph({
  dag,
  onSelectWeek,
}: {
  dag: {
    nodes: { id: string; week_number: number; short_title: string; est_hours: number; pct: number; status: string }[];
    edges: { from: string; to: string; kind: string }[];
  };
  onSelectWeek?: (weekNum: number) => void;
}) {
  const nodes = dag.nodes;
  const cols = Math.min(4, Math.max(2, Math.ceil(nodes.length / 2)));
  const gapX = 205;
  const gapY = 122;
  const boxW = 162;
  const boxH = 72;
  const pad = 22;

  const pos = new Map<string, { x: number; y: number }>();
  nodes.forEach((n, i) => {
    const row = Math.floor(i / cols);
    const col = row % 2 === 0 ? i % cols : cols - 1 - (i % cols);
    pos.set(n.id, { x: pad + col * gapX, y: pad + row * gapY });
  });
  const totalRows = Math.ceil(nodes.length / cols);
  const w = pad * 2 + (cols - 1) * gapX + boxW;
  const h = pad * 2 + (totalRows - 1) * gapY + boxH;

  const styleMap: Record<string, { bg: string; bd: string; tx: string; tag: string }> = {
    completed: { bg: "#ecfdf5", bd: "#059669", tx: "#065f46", tag: "DONE" },
    in_progress: { bg: "#eef2ff", bd: "#4f46e5", tx: "#3730a3", tag: "ACTIVE" },
    unlocked: { bg: "#fffbeb", bd: "#d97706", tx: "#92400e", tag: "READY" },
    locked: { bg: "#f8fafc", bd: "#cbd5e1", tx: "#64748b", tag: "NEXT" },
  };

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${w} ${h}`} className="block w-full min-w-[520px]">
        <defs>
          <marker id="cp-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="#94a3b8" />
          </marker>
        </defs>
        {dag.edges.map((e, i) => {
          const a = pos.get(e.from);
          const b = pos.get(e.to);
          if (!a || !b) return null;
          return (
            <line
              key={i}
              x1={a.x + boxW / 2}
              y1={a.y + boxH / 2}
              x2={b.x + boxW / 2}
              y2={b.y + boxH / 2}
              stroke={e.kind === "foundation" ? "#7c3aed" : "#94a3b8"}
              strokeWidth="2"
              strokeDasharray={e.kind === "foundation" ? "4,4" : undefined}
              opacity={e.kind === "foundation" ? 0.45 : 1}
              markerEnd="url(#cp-arrow)"
            />
          );
        })}
        {nodes.map((n) => {
          const p = pos.get(n.id)!;
          const s = styleMap[n.status] ?? styleMap.locked;
          return (
            <g key={n.id} className="cursor-pointer" onClick={() => onSelectWeek?.(n.week_number)}>
              <rect x={p.x} y={p.y} width={boxW} height={boxH} rx="12" fill={s.bg} stroke={s.bd} strokeWidth="2" />
              <text x={p.x + 12} y={p.y + 19} fontSize="10" fontWeight="800" fill={s.tx}>
                {n.id} · {s.tag} · {n.est_hours}h
              </text>
              <text x={p.x + 12} y={p.y + 39} fontSize="11" fontWeight="700" fill="#0f172a">
                {n.short_title}
              </text>
              <rect x={p.x + 12} y={p.y + 51} width={boxW - 24} height="6" rx="3" fill="#e2e8f0" />
              <rect x={p.x + 12} y={p.y + 51} width={Math.round(((boxW - 24) * n.pct) / 100)} height="6" rx="3" fill={s.bd} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
