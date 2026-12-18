"use client";

import { useState } from "react";

// 1.10: งานกรณีแย่สุดต่อหนึ่งครั้ง sorted array ต้องเลื่อน n ตัวตอน insert, heap ขยับไม่เกินความสูงต้นไม้
const SIZES = [10, 100, 1000, 10_000];
const fmt = (x: number) => x.toLocaleString("en-US");

export function CostCompare() {
  const [n, setN] = useState(1000);
  const h = Math.floor(Math.log2(n + 1)); // node ใหม่ที่ index n อยู่ลึก floor(log2(n+1)) ชั้น
  const rows: { op: string; sorted: number; heap: number; sNote: string; hNote: string }[] = [
    { op: "insert", sorted: n, heap: h, sNote: "item ใหม่ priority ต่ำสุด เลื่อนทุกตัว", hNote: "ดันขึ้นจาก node ใหม่ถึง root" },
    { op: "removeMax", sorted: 1, heap: Math.floor(Math.log2(n - 1)), sNote: "หยิบตัวท้าย", hNote: "เหลือ n−1 ตัว ตัวที่ย้ายมา root จมลงถึง leaf" },
  ];
  return (
    <div className="rounded-2xl border-[1.5px] border-line bg-card p-4">
      <div role="group" aria-label="จำนวน item" className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold">n =</span>
        {SIZES.map((s) => (
          <button key={s} aria-pressed={s === n} onClick={() => setN(s)} className={`min-h-11 rounded-xl border-[1.5px] px-3 font-mono text-sm ${s === n ? "border-on-accent bg-accent font-bold text-on-accent" : "border-line"}`}>{fmt(s)}</button>
        ))}
      </div>
      <div className="mt-4 space-y-5">
        {rows.map((r) => {
          const max = Math.max(r.sorted, r.heap);
          const bar = (v: number) => `${Math.max(1.5, (v / max) * 100)}%`;
          return (
            <div key={r.op}>
              <p lang="en" className="font-mono font-bold">{r.op} กรณีแย่สุด</p>
              {([["sorted array", r.sorted, r.sNote], ["heap", r.heap, r.hNote]] as const).map(([name, v, note]) => (
                <div key={name} className="mt-2 grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-2 text-sm">
                  <span lang="en">{name}</span>
                  <div>
                    <div className="flex items-center gap-2"><span className="h-4 rounded-sm border border-line bg-accent" style={{ width: bar(v) }} /><b className="shrink-0 font-mono">{fmt(v)}</b></div>
                    <span className="text-xs text-ink-soft">{note}</span>
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-base">ตัวเลขคือจำนวนตัวที่ต้องเลื่อน หรือจำนวนชั้นที่ต้องขยับ n เพิ่มทีละ 10 เท่า sorted array ทำงานเพิ่ม 10 เท่า ส่วน heap เพิ่มแค่ 3 ถึง 4 ชั้น</p>
    </div>
  );
}
