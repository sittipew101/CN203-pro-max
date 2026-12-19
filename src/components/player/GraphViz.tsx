import type { Graph, GState, VInfo } from "@/lib/algorithms/graph";

// ภาพกราฟแบบ SVG: ผืน 100 x 50 ตำแหน่งมาจาก preset หรือวางเป็นวงกลมถ้าผู้ใช้ใส่เอง
export type Pos = Record<string, [number, number]>;
const W = 100, H = 50, R = 4.6;

export function circleLayout(V: string[]): Pos {
  const n = V.length;
  return Object.fromEntries(V.map((v, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return [v, [50 + 40 * Math.cos(a), 25 + 19 * Math.sin(a)] as [number, number]];
  }));
}

function pathFor(a: [number, number], b: [number, number], curve: number, t = 0.5): { d: string; lx: number; ly: number; ang: number } {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
  const sx = a[0] + ux * R, sy = a[1] + uy * R, ex = b[0] - ux * (R + 1.2), ey = b[1] - uy * (R + 1.2);
  const mx = (sx + ex) / 2 + nx * curve, my = (sy + ey) / 2 + ny * curve;
  const ang = Math.atan2(ey - my, ex - mx);
  return { d: curve ? `M${sx},${sy} Q${mx},${my} ${ex},${ey}` : `M${sx},${sy} L${ex},${ey}`, lx: (curve ? (sx + ex) / 2 : sx + (ex - sx) * t) + nx * (curve ? curve * 0.5 + 1.8 : 2.2), ly: (curve ? (sy + ey) / 2 : sy + (ey - sy) * t) + ny * (curve ? curve * 0.5 + 1.8 : 2.2), ang };
}

export function GraphViz({ g, pos, state, focus = [], weighted, label, treeEdges, showInfo }: { g: Graph; pos: Pos; state?: GState; focus?: (string | number)[]; weighted: boolean; label: string; treeEdges?: [string, string][]; showInfo?: (v: string, i: VInfo) => string }) {
  const has = (u: string, v: string) => g.adj[u].some(([x]) => x === v);
  const seen = new Set<string>();
  const edges: { u: string; v: string; w: number }[] = [];
  for (const u of g.V) for (const [v, w] of g.adj[u]) {
    const key = g.directed ? `${u}>${v}` : [u, v].sort().join("-");
    if (seen.has(key)) continue;
    seen.add(key); edges.push({ u, v, w });
  }
  // เส้นตรงสองเส้นที่กึ่งกลางทับกัน (เช่นเส้นทแยงตัดกัน) ขยับป้ายน้ำหนักออกจากกัน
  const mids = edges.map(({ u, v }) => [(pos[u][0] + pos[v][0]) / 2, (pos[u][1] + pos[v][1]) / 2]);
  const frac = edges.map((_, i) => { const j = mids.findIndex((m, x) => x < i && Math.hypot(m[0] - mids[i][0], m[1] - mids[i][1]) < 6); return j >= 0 ? 0.68 : mids.some((m, x) => x > i && Math.hypot(m[0] - mids[i][0], m[1] - mids[i][1]) < 6) ? 0.32 : 0.5; });
  const isTree = (u: string, v: string) => !!treeEdges?.some(([a, b]) => (a === u && b === v) || (!g.directed && a === v && b === u));
  const isCur = (u: string, v: string) => !!state?.edge && ((state.edge[0] === u && state.edge[1] === v) || (!g.directed && state.edge[0] === v && state.edge[1] === u));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block h-auto w-full max-w-2xl" lang="en">
      <defs>
        {(["line", "accent", "ok"] as const).map((c) => (
          <marker key={c} id={`ah-${c}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" className={c === "line" ? "fill-ink-soft" : c === "accent" ? "fill-accent-text" : "fill-ok"} />
          </marker>
        ))}
      </defs>
      {edges.map(({ u, v, w }, ei) => {
        const curve = g.directed && has(v, u) ? 3.2 : 0;
        const p = pathFor(pos[u], pos[v], curve, frac[ei]);
        const cur = isCur(u, v), tree = isTree(u, v);
        const tone = cur ? "accent" : tree ? "ok" : "line";
        return (
          <g key={`${u}${v}`}>
            <path d={p.d} fill="none" strokeWidth={cur || tree ? 0.9 : 0.5} className={cur ? "stroke-accent-text" : tree ? "stroke-ok" : "stroke-ink-soft"} markerEnd={g.directed ? `url(#ah-${tone})` : undefined} />
            {weighted && <text x={p.lx} y={p.ly} textAnchor="middle" dominantBaseline="middle" fontSize="2.9" className={`font-mono font-bold ${cur ? "fill-accent-text" : "fill-ink"}`} stroke="var(--paper)" strokeWidth="0.9" paintOrder="stroke">{w}</text>}
          </g>
        );
      })}
      {g.V.map((v) => {
        const [x, y] = pos[v];
        const info = state?.info[v];
        const color = info?.color ?? "white";
        const hot = focus.includes(v) || state?.cur === v;
        const inS = state?.S.includes(v);
        const fill = color === "black" || inS ? "fill-ink" : color === "gray" || hot ? "fill-accent" : "fill-card";
        const txt = color === "black" || inS ? "fill-paper" : color === "gray" || hot ? "fill-on-accent" : "fill-ink";
        const sub = info && showInfo ? showInfo(v, info) : "";
        return (
          <g key={v}>
            <circle cx={x} cy={y} r={R} strokeWidth={hot ? 1.2 : 0.6} className={`${fill} ${hot ? "stroke-accent-text" : "stroke-ink"}`} />
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="3.6" fontWeight="700" className={`font-mono ${txt}`}>{v}</text>
            {sub && <g><rect x={x + R * 0.55} y={y + R * 0.35} width={sub.length * 1.9 + 1.6} height="3.6" rx="1.2" className="fill-accent-soft stroke-line" strokeWidth="0.3" /><text x={x + R * 0.55 + (sub.length * 1.9 + 1.6) / 2} y={y + R * 0.35 + 1.85} textAnchor="middle" dominantBaseline="central" fontSize="2.7" className="fill-ink font-mono font-bold">{sub}</text></g>}
          </g>
        );
      })}
    </svg>
  );
}

const th = "border-b-[1.5px] border-line px-2 py-1 text-left font-mono text-xs font-bold text-ink-soft";
const td = "border-b border-faint px-2 py-1 font-mono text-sm";
export type Col = "color" | "d" | "df" | "pred" | "key" | "comp";
const head: Record<Col, string> = { color: "color", d: "d", df: "d/f", pred: "pred", key: "key", comp: "SCC" };
const sho = (x: number | null) => (x === null ? "∞" : String(x));

export function GraphTable({ g, state, cols, focus = [], dash, compHead = "comp" }: { g: Graph; state: GState; cols: Col[]; focus?: (string | number)[]; dash?: boolean; compHead?: string }) {
  const cell = (v: string, c: Col) => {
    const i = state.info[v];
    switch (c) {
      case "color": return i.color;
      case "d": return sho(i.d);
      case "df": return i.d === null ? "-" : `${i.d}/${i.f ?? ""}`;
      case "pred": return i.pred ?? (dash ? "-" : "null");
      case "key": return sho(i.key);
      case "comp": return state.comp[v] === undefined ? "-" : String(state.comp[v]);
    }
  };
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse" lang="en">
        <caption className="sr-only">ตารางค่าของแต่ละ vertex</caption>
        <thead><tr><th scope="col" className={th}>v</th>{cols.map((c) => <th scope="col" key={c} className={th}>{c === "comp" ? compHead : head[c]}</th>)}</tr></thead>
        <tbody>
          {g.V.map((v) => (
            <tr key={v} className={focus.includes(v) || state.cur === v ? "bg-accent-soft" : ""}>
              <th scope="row" className={`${td} text-left`}>{v}</th>
              {cols.map((c) => <td key={c} className={td}>{cell(v, c)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Chips({ label, items, empty = "ว่าง" }: { label: string; items: string[]; empty?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-sm">
      <span className="font-mono text-xs font-bold text-ink-soft" lang="en">{label}</span>
      {items.length ? items.map((x, i) => <span key={`${x}${i}`} className="grid h-8 min-w-8 place-items-center rounded-lg border-[1.5px] border-line bg-card px-1.5 font-mono text-sm font-bold">{x}</span>) : <span className="text-ink-soft">{empty}</span>}
    </div>
  );
}
