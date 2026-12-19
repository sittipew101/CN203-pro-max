"use client";

import { useMemo, useState } from "react";
import { bucketSort, countingSort, mergeSort, quickSort, radixSort, type Item, type SortStep } from "@/lib/algorithms/sorting";
import { sortingCode } from "@/lib/algorithms/sortingCode";
import { CodePlayer, type Chip } from "./CodePlayer";
import { SortViz } from "./SortViz";

export type Algo = "merge" | "quick" | "counting" | "radix" | "bucket";
export const ALGO_LABEL: Record<Algo, string> = { merge: "mergesort", quick: "quicksort", counting: "counting sort", radix: "radix sort", bucket: "bucket sort" };
const MAX_LEN = 12;

interface Preset { label: string; keys: number[]; tags?: string[]; k?: number; d?: number; base?: number }
// ค่าตั้งต้นที่ไม่ระบุว่า "ของเรา" คัดจากสไลด์ Lec02A/Lec02B หรือเฉลย Hw09 โดยตรง
const presets: Record<Algo, Preset[]> = {
  merge: [
    { label: "สไลด์หน้า 8-10: 24 45 63 85 | 17 31 50 54", keys: [24, 45, 63, 85, 17, 31, 50, 54] },
    { label: "Hw09 ข้อ 1: เทียบน้อยสุด 12 ครั้ง (ของเรา: เรียงอยู่แล้ว)", keys: [1, 2, 3, 4, 5, 6, 7, 8] },
    { label: "Hw09 ข้อ 1: เทียบมากสุด 17 ครั้ง (ของเรา: ลำดับที่หาจากเอนจิน)", keys: [1, 3, 2, 7, 4, 6, 5, 8] },
    { label: "ของเรา: key เท่ากัน ดูว่าตัวไหนออกก่อน", keys: [3, 1, 3, 1], tags: ["a", "b", "c", "d"] },
  ],
  quick: [
    { label: "สไลด์หน้า 36-37: partition 2 8 7 1 3 5 6 4", keys: [2, 8, 7, 1, 3, 5, 6, 4] },
    { label: "สไลด์หน้า 40: เรียงอยู่แล้ว 12 21 33 64 85 (worst case)", keys: [12, 21, 33, 64, 85] },
    { label: "ของเรา: 64 21 33 70 12 85 (ตัวอย่างหน้า 29 แต่ pivot เป็นตัวท้ายตาม partition หน้า 34)", keys: [64, 21, 33, 70, 12, 85] },
    { label: "ของเรา: key เท่ากัน quicksort ไม่ stable", keys: [2, 2, 1], tags: ["a", "b", "c"] },
  ],
  counting: [
    { label: "สไลด์หน้า 10-14: A = 2 5 3 0 2 3 0 3, k = 5", keys: [2, 5, 3, 0, 2, 3, 0, 3], k: 5 },
    { label: "ของเรา: key ซ้ำ ดู stable", keys: [1, 0, 1, 0, 1], k: 1, tags: ["a", "b", "c", "d", "e"] },
  ],
  radix: [
    { label: "สไลด์หน้า 19: 329 657 457 839 436 720 355 (ฐาน 10, 3 หลัก)", keys: [329, 657, 457, 839, 436, 720, 355], d: 3, base: 10 },
    { label: "ของเรา: เลขฐาน 2 สี่หลัก", keys: [5, 12, 3, 9, 14, 0], d: 4, base: 2 },
  ],
  bucket: [
    { label: "สไลด์หน้า 22-29: 7,d 1,c 3,a 7,g 3,b 7,e (key 0-9)", keys: [7, 1, 3, 7, 3, 7], tags: ["d", "c", "a", "g", "b", "e"], k: 10 },
  ],
};

export function parseKeys(text: string, max: number): { ok: true; keys: number[] } | { ok: false; error: string } {
  const raw = text.split(/[\s,]+/).filter(Boolean);
  if (!raw.length) return { ok: false, error: "ใส่ตัวเลขอย่างน้อย 1 ตัว" };
  if (raw.length > MAX_LEN) return { ok: false, error: `ใส่ได้ไม่เกิน ${MAX_LEN} ตัว` };
  if (!raw.every((r) => /^\d{1,4}$/.test(r))) return { ok: false, error: "ใส่ได้เฉพาะจำนวนเต็มไม่ติดลบ (ไม่เกิน 4 หลัก)" };
  const keys = raw.map(Number);
  if (keys.some((x) => x > max)) return { ok: false, error: `ตัวเลขต้องไม่เกิน ${max}` };
  return { ok: true, keys };
}

function build(algo: Algo, p: Preset): SortStep[] {
  switch (algo) {
    case "merge": return mergeSort(p.keys, p.tags);
    case "quick": return quickSort(p.keys, p.tags);
    case "counting": return countingSort(p.keys, p.k ?? Math.max(...p.keys), p.tags);
    case "radix": return radixSort(p.keys, p.d ?? 3, p.base ?? 10, p.tags);
    case "bucket": return bucketSort(p.keys.map((k, i) => ({ k, t: p.tags?.[i] }) as Item), p.k ?? 10);
  }
}

const chips: Record<string, Chip> = {
  done: { label: "เสร็จ", icon: "✓", tone: "ok" },
  cmp: { label: "เทียบ", icon: "?", tone: "accent" },
  other: { label: "ทำงาน", icon: "•" },
};

export function SortPlayer({ id, algo, defaultPreset = 0 }: { id: string; algo: Algo; defaultPreset?: number }) {
  const list = presets[algo];
  const [run, setRun] = useState<Preset & { name: string }>({ ...list[defaultPreset], name: list[defaultPreset].label });
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [k, setK] = useState(0);
  const steps = useMemo(() => build(algo, run), [algo, run]);
  const last = steps.length - 1;
  const i = Math.min(k, last);
  const step = steps[i];
  const isCmp = (step.code === "merge" && step.line === 5) || (step.code === "partition" && step.line === 4);
  const chip = i === last ? chips.done : isCmp ? chips.cmp : chips.other;
  const code = sortingCode[step.code as keyof typeof sortingCode];
  const counters: [string, string | number][] = [];
  if (step.vars.cmp !== undefined) counters.push(["เทียบแล้ว", step.vars.cmp]);
  if (algo === "radix") counters.push(["รอบ", step.vars.i !== undefined ? Number(step.vars.i) + 1 : "-"]);
  if (algo === "bucket" || algo === "counting") counters.push(["n", step.vars.n ?? "-"]);
  if (!counters.length) counters.push(["step", `${i + 1}/${steps.length}`]);

  const hi: Record<string, number[]> = {};
  const f = step.focus as number[];
  if (algo === "counting") {
    const A = step.state.rows[0].cells;
    if (step.line === 6) hi.C = f;
    else if (f.length) { hi.A = f; const key = A[f[0]]; if (typeof key === "number") hi.C = [key]; }
  } else hi.A = f.filter((x) => typeof x === "number");
  if (step.code === "merge") hi.temp = [(step.state.rows[1]?.cells ?? []).filter((c) => c !== null).length - 1].filter((x) => x >= 0 && step.line !== 3);

  function start(p: Preset & { name: string }) {
    setRun(p); setK(0); setError(null); setOpen(false);
    document.getElementById(id)?.scrollIntoView({ block: "start" });
  }
  function custom() {
    const lim = algo === "counting" ? 20 : algo === "bucket" ? 9 : algo === "radix" ? 9999 : 999;
    const a = parseKeys(text, lim);
    if (!a.ok) { setError(a.error); setOpen(true); return; }
    const mx = Math.max(...a.keys);
    const p: Preset & { name: string } = { name: `ตัวเลขของคุณ (${ALGO_LABEL[algo]})`, keys: a.keys, k: algo === "bucket" ? 10 : mx, d: String(mx).length, base: 10, label: "" };
    start(p);
  }
  const input = (
    <details id={`${id}-input`} open={open} onToggle={(e) => setOpen(e.currentTarget.open)} className="scroll-mt-4 card">
      <summary className="flex min-h-12 cursor-pointer items-center px-4 font-semibold">ใส่ตัวเลขเอง หรือเลือกตัวอย่าง</summary>
      <form onSubmit={(e) => { e.preventDefault(); custom(); }} className="border-t border-faint p-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="min-w-0 flex-1 basis-56 text-sm font-semibold">ตัวเลข (ไม่เกิน {MAX_LEN} ตัว)
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="เช่น 5 2 9 1 5 6" autoComplete="off" aria-invalid={!!error} className="mt-1 block min-h-11 w-full rounded-xl border-[1.5px] border-line bg-paper px-3 font-mono text-base" />
          </label>
          <button className="min-h-11 rounded-xl border-[1.5px] border-on-accent bg-accent px-5 font-semibold text-on-accent hover:brightness-105">เริ่ม</button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-ink-soft">ตัวอย่าง</span>
          {list.map((p) => <button key={p.label} type="button" onClick={() => start({ ...p, name: p.label })} className="min-h-11 rounded-xl border-[1.5px] border-line px-3 font-medium hover:bg-accent-soft">{p.label}</button>)}
        </div>
        {error && <p role="alert" className="mt-3 rounded-xl border-[1.5px] border-bad p-3 text-bad"><span aria-hidden>✗ </span>{error}</p>}
      </form>
    </details>
  );

  const vars = Object.entries(step.vars).filter(([n]) => n !== "cmp").map(([n, v]) => `${n} = ${v}`).join(", ");
  return (
    <CodePlayer id={id} label={`ตัวเล่น ${ALGO_LABEL[algo]}`} code={[...code]} stacked codeName={step.code} line={step.line} explain={step.explain} total={steps.length} k={k} setK={setK} chip={chip} counters={counters} input={input}
      vars={<p className="mt-1 font-mono text-xs text-ink-soft" lang="en">{vars}</p>}>
      <p className="mb-2 text-sm text-ink-soft">{run.name}</p>
      <SortViz state={step.state} hi={hi} base={algo === "counting" ? 1 : 0} />
    </CodePlayer>
  );
}
