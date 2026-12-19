import type { Cell, Row, SortState } from "@/lib/algorithms/sorting";

// ภาพ array หลายแถว (A, temp, C, B) และ bucket แบบ linked list ไม่มี state ใช้ร่วมกับควิซได้
const box = "grid h-10 min-w-10 place-items-center border-[1.5px] px-1 font-mono text-sm font-bold";

export function SortRow({ row, hi = [], dim, ptrs, base = 0 }: { row: Row; hi?: number[]; dim?: (i: number) => boolean; ptrs?: Record<string, number>; base?: number }) {
  const at = (i: number) => Object.entries(ptrs ?? {}).filter(([, v]) => v === i).map(([k]) => k).join(" ");
  return (
    <div className="flex items-start gap-2">
      <span className="w-14 shrink-0 pt-6 text-right font-mono text-xs text-ink-soft" lang="en">{row.label}</span>
      <div className="flex flex-wrap gap-y-1" role="img" aria-label={`${row.label}: ${row.cells.map((c, i) => `${i + base}=${c ?? "ว่าง"}`).join(" ")}`}>
        {row.cells.map((c: Cell, i) => (
          <div key={i} className={`flex flex-col items-center ${dim?.(i) ? "opacity-45" : ""}`}>
            <span className={`font-mono text-xs ${hi.includes(i) ? "font-bold text-ink" : "text-ink-soft"}`}>{i + base}</span>
            <span className={`${box} ${hi.includes(i) ? "border-on-accent bg-accent text-on-accent" : "border-line bg-card"}`}>{c ?? ""}</span>
            {row.tags && <span className="font-mono text-[11px] text-ink-soft">{row.tags[i] ?? "\u00a0"}</span>}
            {ptrs && <span className="min-h-4 font-mono text-[11px] font-bold text-accent-text">{at(i) || "\u00a0"}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Buckets({ buckets, hi }: { buckets: string[][]; hi?: number }) {
  return (
    <div role="img" aria-label={`bucket: ${buckets.map((b, i) => `${i}: ${b.join(" → ") || "ว่าง"}`).join("; ")}`} className="flex flex-wrap gap-1">
      {buckets.map((b, i) => (
        <div key={i} className="flex w-12 flex-col items-center gap-1">
          <span className={`font-mono text-xs ${hi === i ? "font-bold text-ink" : "text-ink-soft"}`}>{i}</span>
          <span className={`${box} w-full ${hi === i ? "border-on-accent bg-accent" : "border-line bg-accent-soft"}`} />
          {b.map((t, x) => <span key={x} className="grid h-8 w-full place-items-center border-[1.5px] border-line bg-card font-mono text-xs">{t}</span>)}
        </div>
      ))}
    </div>
  );
}

export function SortViz({ state, hi = {}, base = 0, ptrs }: { state: SortState; hi?: Record<string, number[]>; base?: number; ptrs?: boolean }) {
  const [lo, up] = state.range ?? [0, state.rows[0]?.cells.length - 1];
  return (
    <div className="space-y-3">
      {state.rows.map((r, n) => (
        <SortRow key={r.label} row={r} hi={hi[r.label] ?? []} base={r.label === "C" ? 0 : base} ptrs={n === 0 && ptrs !== false ? state.ptrs : undefined} dim={n === 0 && state.range ? (i) => i < lo || i > up : undefined} />
      ))}
      {state.buckets && <Buckets buckets={state.buckets} hi={Object.values(state.ptrs)[0]} />}
    </div>
  );
}
