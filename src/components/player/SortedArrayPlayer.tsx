"use client";

import { useMemo, useState } from "react";
import { sortedCode, sortedInsert } from "@/lib/algorithms/sortedPQ";
import { CodePlayer, type Chip } from "./CodePlayer";

const presets = [
  { label: "ใส่ 4 ลง [1, 3, 5, 8]", a: [1, 3, 5, 8], x: 4 },
  { label: "กรณีแย่สุด: ใส่ 0", a: [1, 3, 5, 8, 9, 12], x: 0 },
  { label: "กรณีดีสุด: ใส่ 20", a: [1, 3, 5, 8, 9, 12], x: 20 },
];

const chipOf = (line: number): Chip =>
  line === 8 ? { icon: "⚖", label: "จังหวะเทียบ", tone: "accent" }
  : line === 9 ? { icon: "→", label: "เลื่อนไปขวา" }
  : line === 12 || line === 4 ? { icon: "✓", label: "วาง newItem", tone: "ok" }
  : { icon: "•", label: "คำนวณ" };

export function SortedArrayPlayer({ id }: { id: string }) {
  const [p, setP] = useState(presets[0]);
  const [k, setK] = useState(0);
  const steps = useMemo(() => sortedInsert(p.a, p.x), [p]);
  const step = steps[Math.min(k, steps.length - 1)];
  const { a, n, held, j } = step.state;
  const placed = step.line >= 12 || step.line === 4;

  return (
    <CodePlayer
      id={id} label="ตัวเล่น insert ของ PQ แบบ sorted array" code={sortedCode} codeName="insert" line={step.line} explain={step.explain}
      total={steps.length} k={k} setK={setK} chip={chipOf(step.line)}
      counters={[["เทียบ", step.vars.comparisons], ["เลื่อน", step.vars.shifts]]}
      vars={`nItems=${step.vars.nItems}${j !== undefined ? `  j=${j}` : ""}`}
      input={
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-ink-soft">ตัวอย่าง</span>
          {presets.map((q) => (
            <button key={q.label} type="button" aria-pressed={q === p} onClick={() => { setP(q); setK(0); }} className={`min-h-11 rounded-xl border-[1.5px] border-line px-3 font-medium hover:bg-accent-soft ${q === p ? "bg-accent-soft font-bold" : ""}`}>{q.label}</button>
          ))}
        </div>
      }
    >
      <p className="mb-3 text-sm"><span lang="en" className="rounded-md border-[1.5px] border-line px-2 py-0.5 font-mono">newItem = {held}</span> <span className="text-ink-soft">{placed ? "วางลง array แล้ว" : "ยังถืออยู่"}</span></p>
      <ol aria-label="item[]" className="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1.5">
        {a.map((v, i) => {
          const on = step.focus.includes(i);
          return (
            <li key={i} className="flex flex-col items-center">
              <span className={`grid h-11 w-full place-items-center rounded-lg border-[1.5px] font-mono font-bold ${on ? "border-on-accent bg-accent text-on-accent" : i < n ? "border-line bg-card" : "border-dashed border-faint text-ink-soft"}`}>{Number.isNaN(v) ? "" : v}</span>
              <span className="mt-0.5 font-mono text-[10px] leading-3 text-ink-soft">{i}</span>
              {j === i && <b className="font-mono text-[10px] leading-3 text-accent-text">j</b>}
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-sm text-ink-soft">ช่องเส้นประคือช่องว่างท้าย array (nItems = {n}) ตัว priority มากสุดอยู่ขวาสุดเสมอ</p>
    </CodePlayer>
  );
}
