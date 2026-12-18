import { bHeight as height, type BN as T, type Key } from "@/lib/algorithms/btree";

// วาด B-tree ให้เหมือนภาพสไลด์ Lec03C: node เป็นกล่องสี่เหลี่ยมที่เรียง key ในแนวนอน ไม่มี state ใช้ร่วมกับควิซได้
const KW = 28; // ความกว้างต่อ key
const PADX = 14;
const NH = 28;
const ROW = 70;
const GAP = 14;

interface Pos { n: T; x: number; y: number; w: number; parent: Pos | null }
const widthOf = (n: T) => Math.max(n.keys.length, 1) * KW + PADX;

function layout(root: T | null) {
  const out: Pos[] = [];
  const subW = new Map<T, number>();
  const sw = (n: T): number => {
    const own = widthOf(n);
    const w = n.kids.length ? Math.max(own, n.kids.reduce((s, k) => s + sw(k), 0) + GAP * (n.kids.length - 1)) : own;
    subW.set(n, w);
    return w;
  };
  const go = (n: T, left: number, d: number, parent: Pos | null) => {
    const w = subW.get(n)!;
    let x = left + w / 2;
    const p: Pos = { n, x, y: d * ROW + NH / 2 + 4, w: widthOf(n), parent };
    out.push(p);
    if (n.kids.length) {
      let cur = left + (w - (n.kids.reduce((s, k) => s + subW.get(k)!, 0) + GAP * (n.kids.length - 1))) / 2;
      const cps: Pos[] = [];
      for (const k of n.kids) { cps.push(go(k, cur, d + 1, p)); cur += subW.get(k)! + GAP; }
      x = (cps[0].x + cps[cps.length - 1].x) / 2;
      p.x = x;
    }
    return p;
  };
  if (root) { sw(root); go(root, 0, 0, null); }
  return { out, width: root ? subW.get(root)! : 0 };
}

interface Props {
  root: T | null;
  /** node ที่ไฮไลต์ (พื้น accent) */
  hi?: number[];
  /** node ที่ล้นหรือขาด (ขอบ bad) */
  bad?: number[];
  /** key ที่เน้น */
  mark?: Key;
  /** ถ้าส่งมา node กดได้ (ใช้ในควิซ) */
  pick?: (id: number) => void;
  picked?: number[];
  label?: string;
  /** ซ่อนสี bad เพื่อไม่ให้ใบ้คำตอบในควิซ */
  quiet?: boolean;
}

export function BTreeViz({ root, hi = [], bad = [], mark, pick, picked = [], label, quiet }: Props) {
  if (!root) return <p className="grid min-h-24 place-items-center text-ink-soft">ต้นไม้ว่าง</p>;
  const { out: ps, width } = layout(root);
  const W = width + 8;
  const H = (height(root) + 1) * ROW - (ROW - NH) + 10;
  return (
    <div className="overflow-x-auto">
      <svg viewBox={`-4 0 ${W} ${H}`} role="img" aria-label={label ?? "B-tree"} style={{ maxWidth: W * 1.4, minWidth: Math.min(W, 420) }} className="mx-auto block w-full">
        {ps.map((p) => p.parent && (() => {
          const par = p.parent!;
          const i = par.n.kids.indexOf(p.n);
          const total = Math.max(par.n.keys.length, 1) * KW;
          const sx = par.x - total / 2 + (i / Math.max(par.n.keys.length, 1)) * total;
          return <line key={`e${p.n.id}`} x1={sx} y1={par.y + NH / 2} x2={p.x} y2={p.y - NH / 2} className="stroke-ink-soft" strokeWidth={1.5} />;
        })())}
        {ps.map((p) => {
          const on = hi.includes(p.n.id);
          const sel = picked.includes(p.n.id);
          const isBad = !quiet && bad.includes(p.n.id);
          const total = Math.max(p.n.keys.length, 1) * KW;
          return (
            <g key={p.n.id} onClick={pick ? () => pick(p.n.id) : undefined} onKeyDown={pick ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(p.n.id); } } : undefined} role={pick ? "button" : undefined} tabIndex={pick ? 0 : undefined} aria-pressed={pick ? sel : undefined} aria-label={pick ? `node ${p.n.keys.join(" ")}` : undefined} className={pick ? "cursor-pointer outline-none focus-visible:[&>rect]:stroke-[4]" : undefined}>
              <rect x={p.x - p.w / 2} y={p.y - NH / 2} width={p.w} height={NH} rx={4} className={`${on || sel ? "fill-accent" : "fill-card"} ${isBad ? "stroke-bad" : "stroke-ink"}`} strokeWidth={isBad || sel ? 3 : 1.5} strokeDasharray={p.n.keys.length === 0 ? "4 3" : undefined} />
              {p.n.keys.map((k, i) => (
                <text key={i} x={p.x - total / 2 + KW * (i + 0.5)} y={p.y} textAnchor="middle" dominantBaseline="central" className={`font-mono text-[13px] ${k === mark ? "font-black" : "font-bold"} ${on || sel ? "fill-on-accent" : k === mark ? "fill-accent-text" : "fill-ink"}`} textDecoration={k === mark ? "underline" : undefined}>{k}</text>
              ))}
            </g>
          );
        })}
        <title>{`สูง ${height(root)}`}</title>
      </svg>
    </div>
  );
}
