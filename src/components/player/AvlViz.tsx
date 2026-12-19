import { bf, height, type Ghost, type N } from "@/lib/algorithms/avl";

// วาด AVL tree ให้เหมือนภาพสไลด์: ตัวเลขใน node, BF ข้าง node, ป้าย w/z/y/x ใต้ node ไม่มี state ใช้ร่วมกับควิซได้
const DX = 32;
const ROW = 62;
const R = 14;

interface Pos { n: N; x: number; y: number; parent: Pos | null }

function layout(root: N | null) {
  const out: Pos[] = [];
  let i = 0;
  const go = (n: N | null, d: number, parent: Pos | null) => {
    if (!n) return;
    const p: Pos = { n, x: 0, y: d * ROW + R + 6, parent };
    go(n.l, d + 1, p);
    p.x = (i++ + 0.5) * DX;
    out.push(p);
    go(n.r, d + 1, p);
  };
  go(root, 0, null);
  return out;
}

interface Props {
  root: N | null;
  /** id → ป้ายใต้ node เช่น { 5: "z" } */
  tags?: Record<number, string>;
  /** node ที่ไฮไลต์ (พื้น accent) */
  focus?: number[];
  ring?: "solid" | "dashed" | null;
  ghost?: Ghost;
  showBf?: boolean;
  /** ถ้าส่งมา node กดได้ (ใช้ในควิซ) */
  pick?: (id: number) => void;
  /** node ที่ผู้ใช้เลือกไว้ */
  picked?: number[];
  label?: string;
  /** id → ข้อความแทน key ใน node เช่น ป้าย A, B, C ในโจทย์ใส่ key ลงรูปร่าง */
  names?: Record<number, string>;
}

export function AvlViz({ root, tags = {}, focus = [], ring = null, ghost, showBf = true, pick, picked = [], label, names }: Props) {
  const ps = layout(root);
  if (ps.length === 0) return <p className="grid min-h-24 place-items-center text-ink-soft">ต้นไม้ว่าง (สูง −1)</p>;
  const depth = Math.max(...ps.map((p) => Math.round((p.y - R - 6) / ROW))) + (ghost ? 1 : 0);
  const PAD = 26; // เผื่อที่ให้ป้าย BF ที่ยื่นออกนอก node ริมซ้าย/ขวา
  const W = ps.length * DX + (ghost ? DX : 0);
  const byId = new Map(ps.map((p) => [p.n.id, p]));
  const gp = ghost ? byId.get(ghost.parent) : undefined;
  const H = (depth + 1) * ROW + 10;
  // ต้นใหญ่ไม่ย่อจนตัวหนังสือเล็กเกินอ่าน ให้เลื่อนแนวนอนแทน (1 หน่วย = 1px)
  const natural = W + PAD * 2;
  return (
    <div className="overflow-x-auto">
    <svg viewBox={`${-PAD} 0 ${W + PAD * 2} ${H}`} role="img" aria-label={label ?? `ต้นไม้ AVL ที่มี key ${ps.map((p) => p.n.key).join(", ")} เรียงจากซ้ายไปขวา`} style={{ maxWidth: natural * 1.5, minWidth: Math.min(natural, 460) }} className="mx-auto block w-full">
      {ps.map((p) => p.parent && <line key={`e${p.n.id}`} x1={p.parent.x} y1={p.parent.y} x2={p.x} y2={p.y} className="stroke-ink-soft" strokeWidth={1.5} />)}
      {gp && ghost && (
        <g aria-label={`node ${ghost.key} ที่กำลังถูกลบ`}>
          <line x1={gp.x} y1={gp.y} x2={gp.x + (ghost.side === "l" ? -DX * 0.6 : DX * 0.6)} y2={gp.y + ROW} className="stroke-ink-soft" strokeDasharray="3 3" strokeWidth={1.5} />
          <circle cx={gp.x + (ghost.side === "l" ? -DX * 0.6 : DX * 0.6)} cy={gp.y + ROW} r={R} fill="none" className="stroke-ink" strokeDasharray="4 3" strokeWidth={1.5} />
          <text x={gp.x + (ghost.side === "l" ? -DX * 0.6 : DX * 0.6)} y={gp.y + ROW} textAnchor="middle" dominantBaseline="central" className="fill-ink-soft font-mono text-[13px]">{ghost.key}</text>
        </g>
      )}
      {ps.map((p) => {
        const on = focus.includes(p.n.id);
        const sel = picked.includes(p.n.id);
        const b = bf(p.n);
        const bad = showBf && Math.abs(b) > 1; // ซ่อน BF แล้วต้องไม่ใบ้ด้วยสีแดง
        const tag = tags[p.n.id];
        return (
          <g key={p.n.id} onClick={pick ? () => pick(p.n.id) : undefined} onKeyDown={pick ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(p.n.id); } } : undefined} role={pick ? "button" : undefined} tabIndex={pick ? 0 : undefined} aria-pressed={pick ? sel : undefined} aria-label={pick ? `node ${p.n.key}` : undefined} className={pick ? "cursor-pointer outline-none focus-visible:[&>circle:first-of-type]:stroke-[4]" : undefined}>
            {(on && ring) && <circle cx={p.x} cy={p.y} r={R + 4} fill="none" className="stroke-ink" strokeWidth={2} strokeDasharray={ring === "dashed" ? "4 3" : undefined} />}
            <circle cx={p.x} cy={p.y} r={R} className={`${on || sel ? "fill-accent" : "fill-card"} ${bad ? "stroke-bad" : "stroke-ink"}`} strokeWidth={bad || sel ? 3 : 1.5} />
            <text x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central" className={`font-mono text-[13px] font-bold ${on || sel ? "fill-on-accent" : "fill-ink"}`}>{names?.[p.n.id] ?? p.n.key}</text>
            {showBf && <text x={p.parent && p.x < p.parent.x ? p.x - R - 1 : p.x + R + 1} y={p.y - R + 1} textAnchor={p.parent && p.x < p.parent.x ? "end" : "start"} className={`font-mono text-[10px] font-bold ${bad ? "fill-bad" : "fill-ink-soft"}`}>{b > 0 ? `+${b}` : b}</text>}
            {tag && <text x={p.x} y={p.y + R + 13} textAnchor="middle" className="fill-accent-text font-mono text-[11px] font-bold">{tag}</text>}
          </g>
        );
      })}
      <title>{`สูง ${height(root)}`}</title>
    </svg>
    </div>
  );
}
