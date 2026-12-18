"use client";

import { useState } from "react";

// 1.4: ทางที่ insert ขึ้น และ removeMax ลง ยาวไม่เกินความสูงของต้นไม้ floor(log2 n)
const W = 352;
const ROW = 46;
const pos = (i: number) => {
  const d = Math.floor(Math.log2(i + 1));
  const k = i - (2 ** d - 1);
  return { x: ((k + 0.5) / 2 ** d) * W, y: d * ROW + 14 };
};

export function PathDemo() {
  const [n, setN] = useState(12);
  const [mode, setMode] = useState<"up" | "down">("up");
  const h = Math.floor(Math.log2(n));
  // insert: node ใหม่อยู่ที่ index n-1 ไล่ parent ขึ้นไป root; removeMax: จาก root ไล่ลูกซ้ายลงไปถึง leaf ชั้นล่างสุด
  const path: number[] = [];
  if (mode === "up") for (let i = n - 1; ; i = (i - 1) >> 1) { path.push(i); if (i === 0) break; }
  else for (let i = 0; i < n; i = 2 * i + 1) path.push(i);
  const on = new Set(path);
  const levels = h + 1;

  return (
    <div className="rounded-2xl border-[1.5px] border-line bg-card p-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm font-semibold">n = <span className="w-7 font-mono">{n}</span>
          <input type="range" min={1} max={31} value={n} onChange={(e) => setN(Number(e.target.value))} className="w-40 accent-accent" />
        </label>
        <div role="group" aria-label="ทิศทาง" className="flex gap-2">
          {(["up", "down"] as const).map((m) => (
            <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)} className={`min-h-11 rounded-xl border-[1.5px] px-3 text-sm font-semibold ${mode === m ? "border-on-accent bg-accent text-on-accent" : "border-line"}`}>{m === "up" ? "insert: ขึ้น" : "removeMax: ลง"}</button>
          ))}
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${levels * ROW + 4}`} role="img" aria-label={`ต้นไม้ ${n} node ความสูง ${h} ทางที่ไฮไลต์ยาว ${path.length - 1} ช่วง`} className="mx-auto mt-3 block w-full max-w-md">
        {Array.from({ length: n }, (_, i) => i > 0 && (
          <line key={i} x1={pos((i - 1) >> 1).x} y1={pos((i - 1) >> 1).y} x2={pos(i).x} y2={pos(i).y} strokeWidth={on.has(i) && on.has((i - 1) >> 1) ? 4 : 1.5} className={on.has(i) && on.has((i - 1) >> 1) ? "stroke-accent" : "stroke-ink-soft"} />
        ))}
        {Array.from({ length: n }, (_, i) => (
          <circle key={i} cx={pos(i).x} cy={pos(i).y} r={8} strokeWidth={1.5} className={`stroke-ink ${on.has(i) ? "fill-accent" : "fill-card"}`} />
        ))}
      </svg>
      <p className="mt-2 text-base">
        {n} node สูง <b className="font-mono">⌊log₂ {n}⌋ = {h}</b> ชั้น ทาง{mode === "up" ? "ขึ้นจาก node ใหม่ไป root" : "ลงจาก root ไป leaf"} ยาว <b className="font-mono">{path.length - 1}</b> ช่วง
        กรณีแย่สุดจึงขยับไม่เกิน {h} ครั้ง ลองเพิ่ม n เป็นสองเท่า ความสูงเพิ่มแค่ 1
      </p>
    </div>
  );
}
