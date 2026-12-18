import type { Cell } from "@/lib/algorithms/hash";

// ภาพ hash table: open addressing เป็นแถวของช่อง (index อยู่เหนือช่อง) ส่วน chaining เป็นแถวตั้งที่แต่ละช่องมี linked list
// ไม่มี state ใช้ร่วมกับควิซได้
const cell = "grid h-10 min-w-10 place-items-center border-[1.5px] px-1 font-mono text-sm font-bold";

export function HashOpenViz({ table, hi = [], tail = [], label }: { table: Cell[]; hi?: number[]; tail?: number[]; label?: string }) {
  return (
    <div role="img" aria-label={label ?? `ตาราง ${table.length} ช่อง: ${table.map((c, i) => `${i}=${c ?? "ว่าง"}`).join(" ")}`} className="flex flex-wrap gap-y-3">
      {table.map((c, i) => (
        <div key={i} className="flex flex-col items-center">
          <span className={`font-mono text-xs ${hi.includes(i) ? "font-bold text-ink" : "text-ink-soft"}`}>{i}</span>
          <span className={`${cell} ${hi.includes(i) ? "border-on-accent bg-accent text-on-accent" : tail.includes(i) ? "border-line bg-accent-soft" : "border-line bg-card"}`}>{c ?? ""}</span>
        </div>
      ))}
    </div>
  );
}

export function HashChainViz({ chains, hi = [], mark }: { chains: number[][]; hi?: number[]; mark?: number }) {
  return (
    <div role="img" aria-label={`ตาราง ${chains.length} ช่อง แต่ละช่องเป็น linked list: ${chains.map((c, i) => `${i}: ${c.join("→") || "ว่าง"}`).join("; ")}`} className="flex flex-col gap-1">
      {chains.map((c, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className={`w-6 text-right font-mono text-xs ${hi.includes(i) ? "font-bold text-ink" : "text-ink-soft"}`}>{i}</span>
          <span className={`grid h-7 w-8 place-items-center border-[1.5px] ${hi.includes(i) ? "border-on-accent bg-accent" : "border-line bg-card"}`} />
          {c.map((k) => (
            <span key={k} className="flex items-center gap-1">
              <span aria-hidden className="text-ink-soft">→</span>
              <span className={`grid h-7 min-w-9 place-items-center border-[1.5px] px-1 font-mono text-xs font-bold ${k === mark ? "border-on-accent bg-accent text-on-accent" : "border-line bg-card"}`}>{k}</span>
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
