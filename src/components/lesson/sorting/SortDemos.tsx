"use client";

import { useState } from "react";
import { M } from "@/components/Math";
import { rng, shuffle } from "@/lib/quiz/rng";
import { decisionBound, mergeBounds, mergeSort, quickBest, quickSort, quickWorst } from "@/lib/algorithms/sorting";

const pill = (on: boolean) => `min-h-11 rounded-xl border-[1.5px] px-3 font-medium ${on ? "border-on-accent bg-accent text-on-accent" : "border-line hover:bg-accent-soft"}`;
const num = "min-h-11 rounded-xl border-[1.5px] border-line bg-paper px-3 font-mono text-base";

/** ลองเรียงด้วย mergesort กับ quicksort แล้วนับการเทียบ เทียบ input หลายแบบ */
export function CompareCount() {
  const [shape, setShape] = useState<"sorted" | "reverse" | "mixed" | "same">("sorted");
  const [n, setN] = useState(8);
  const base = Array.from({ length: n }, (_, i) => i + 1);
  const mixed = shuffle(rng(n * 7 + 1), base);
  const keys = shape === "sorted" ? base : shape === "reverse" ? [...base].reverse() : shape === "same" ? base.map(() => 4) : mixed;
  const m = mergeSort(keys).at(-1)!.vars.cmp as number;
  const q = (quickSort(keys).at(-1)!.vars.cmp as number) ?? 0;
  const names = { sorted: "เรียงอยู่แล้ว", reverse: "เรียงกลับด้าน", mixed: "สลับกันมั่ว ๆ", same: "เท่ากันหมด" };
  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-center gap-2">
        {(Object.keys(names) as (keyof typeof names)[]).map((s) => <button key={s} aria-pressed={shape === s} onClick={() => setShape(s)} className={pill(shape === s)}>{names[s]}</button>)}
        <label className="ml-2 text-sm font-semibold">n <input type="number" min={2} max={40} value={n} onChange={(e) => setN(Math.max(2, Math.min(40, Number(e.target.value) || 2)))} className={`${num} w-20`} /></label>
      </div>
      <p lang="en" className="mt-3 break-words font-mono text-sm">input = {keys.join(" ")}</p>
      <table className="mt-3 min-w-[20rem] border-collapse text-left"><thead><tr className="border-b-[1.5px] border-line"><th className="pr-4">วิธี</th><th className="pr-4">เทียบกี่ครั้ง</th><th>ช่วงที่เป็นไปได้ที่ n = {n}</th></tr></thead>
        <tbody>
          <tr className="border-b border-faint"><td className="py-1 pr-4" lang="en">mergesort</td><td className="pr-4 font-mono font-bold">{m}</td><td className="font-mono">{mergeBounds(n)[0]} ถึง {mergeBounds(n)[1]}</td></tr>
          <tr className="border-b border-faint"><td className="py-1 pr-4" lang="en">quicksort (pivot ตัวท้าย)</td><td className="pr-4 font-mono font-bold">{q}</td><td className="font-mono">{quickBest(n)} ถึง {quickWorst(n)}</td></tr>
        </tbody></table>
      <p className="mt-2 text-sm text-ink-soft">ลองสลับเป็น &quot;เรียงอยู่แล้ว&quot; แล้วดู quicksort: pivot เป็นตัวมากสุดทุกรอบ ฝั่งซ้ายได้ n − 1 ตัว ฝั่งขวาว่าง ได้ n(n − 1)/2 ครั้ง ส่วน mergesort แทบไม่ขึ้นกับหน้าตา input</p>
    </div>
  );
}

interface Node { cmp?: [number, number]; le?: Node; gt?: Node; leaf?: number[] }
// สไลด์หน้า 4: decision tree ของ comparison sort 3 ตัว (a1 a2 a3 ใช้เลข 0 1 2)
const TREE: Node = { cmp: [0, 1],
  le: { cmp: [1, 2], le: { leaf: [0, 1, 2] }, gt: { cmp: [0, 2], le: { leaf: [0, 2, 1] }, gt: { leaf: [2, 0, 1] } } },
  gt: { cmp: [0, 2], le: { leaf: [1, 0, 2] }, gt: { cmp: [1, 2], le: { leaf: [1, 2, 0] }, gt: { leaf: [2, 1, 0] } } } };

/** เดินตาม decision tree ของสไลด์หน้า 4 ด้วย input 3 ตัวของเรา */
export function DecisionTreeDemo() {
  const [t, setT] = useState("30 10 20");
  const a = t.split(/[\s,]+/).filter(Boolean).map(Number);
  const ok = a.length === 3 && a.every(Number.isFinite);
  const path: string[] = [];
  let leaf: number[] | undefined;
  if (ok) {
    let node = TREE;
    while (node.cmp) {
      const [x, y] = node.cmp, le = a[x] <= a[y];
      path.push(`a${x + 1} : a${y + 1} → ${a[x]} ${le ? "≤" : ">"} ${a[y]}`);
      node = le ? node.le! : node.gt!;
    }
    leaf = node.leaf;
  }
  return (
    <div className="card p-4">
      <label className="text-sm font-semibold">a1 a2 a3 <input value={t} onChange={(e) => setT(e.target.value)} className={`${num} ml-2 w-44`} aria-label="ตัวเลข 3 ตัว" /></label>
      {ok ? (
        <>
          <ol lang="en" className="mt-3 list-decimal space-y-1 pl-6 font-mono text-sm">{path.map((p) => <li key={p}>{p}</li>)}</ol>
          <p className="mt-3">ถึง leaf ⟨a{leaf!.map((x) => x + 1).join(", a")}⟩ เทียบไป {path.length} ครั้ง ได้ลำดับ <b className="font-mono">{leaf!.map((x) => a[x]).join(" ")}</b></p>
        </>
      ) : <p className="mt-3 text-ink-soft">ใส่ตัวเลข 3 ตัวคั่นด้วยช่องว่าง</p>}
      <p className="mt-2 text-sm text-ink-soft">tree นี้มี 6 = 3! leaf ลึกสุด 3 ชั้น จึงเทียบได้มากสุด 3 ครั้ง ตรงกับ ⌈log₂ 6⌉ = 3 (tree อื่นของ input 3 ตัวก็ต้องลึกอย่างน้อยเท่านี้ ตัวอย่างในสไลด์หน้า 6 มีสอง tree)</p>
    </div>
  );
}

/** ตาราง n, n!, ⌈log₂ n!⌉ เทียบกับจำนวนเทียบมากสุดของ mergesort */
export function BoundTable() {
  const rows = Array.from({ length: 10 }, (_, i) => i + 1);
  const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
  return (
    <div className="card overflow-x-auto p-4">
      <table className="min-w-[28rem] border-collapse text-left"><thead><tr className="border-b-[1.5px] border-line"><th className="pr-4">n</th><th className="pr-4"><M tex="n!" /> (leaf)</th><th className="pr-4"><M tex="\lceil \log_2 n! \rceil" /> (ขอบล่าง)</th><th>mergesort เทียบมากสุด</th></tr></thead>
        <tbody>{rows.map((n) => <tr key={n} className="border-b border-faint font-mono"><td className="py-1 pr-4">{n}</td><td className="pr-4">{fact(n).toLocaleString("en-US")}</td><td className="pr-4">{decisionBound(n)}</td><td>{mergeBounds(n)[1]}</td></tr>)}</tbody></table>
      <p className="mt-2 text-sm text-ink-soft">mergesort ไม่เคยต่ำกว่าขอบล่าง และตรงกับขอบล่างพอดีที่ n = 1 ถึง 4 (n = 5 ได้ 8 เทียบกับขอบล่าง 7) แปลว่ามันใกล้ขอบล่างมาก</p>
    </div>
  );
}

const SUMMARY: { name: string; worst: string; avg: string; best: string; stable: boolean; ext: "I" | "E"; inplace: boolean }[] = [
  { name: "Bubble Sort", worst: "n²", avg: "n²", best: "n²", stable: true, ext: "I", inplace: true },
  { name: "Selection Sort", worst: "n²", avg: "n²", best: "n²", stable: false, ext: "I", inplace: true },
  { name: "Insertion Sort", worst: "n²", avg: "n²", best: "n", stable: true, ext: "I", inplace: true },
  { name: "Heapsort", worst: "n log n", avg: "n log n", best: "n log n", stable: false, ext: "I", inplace: true },
  { name: "Mergesort", worst: "n log n", avg: "n log n", best: "n log n", stable: true, ext: "E", inplace: false },
  { name: "Quicksort", worst: "n²", avg: "n log n", best: "n log n", stable: false, ext: "I", inplace: true },
];
/** ตารางสรุปจากสไลด์ Lec02A หน้า 59 กรองได้ */
export function SummaryTable() {
  const [f, setF] = useState<"all" | "stable" | "inplace" | "fast">("all");
  const shown = SUMMARY.filter((r) => f === "all" || (f === "stable" && r.stable) || (f === "inplace" && r.inplace) || (f === "fast" && r.worst === "n log n"));
  const tick = (b: boolean) => <span aria-label={b ? "ใช่" : "ไม่"}>{b ? "✓" : "✗"}</span>;
  return (
    <div className="card p-4">
      <div className="flex flex-wrap gap-2">
        {([["all", "ทั้งหมด"], ["stable", "เฉพาะ stable"], ["inplace", "เฉพาะ in-place"], ["fast", "worst case O(n log n)"]] as const).map(([k, l]) => <button key={k} aria-pressed={f === k} onClick={() => setF(k)} className={pill(f === k)}>{l}</button>)}
      </div>
      <div className="mt-3 overflow-x-auto"><table className="min-w-[34rem] border-collapse text-left"><thead><tr className="border-b-[1.5px] border-line"><th className="pr-4">วิธี</th><th className="pr-4">worst</th><th className="pr-4">average</th><th className="pr-4">best</th><th className="pr-4">stable</th><th className="pr-4">I/E</th><th>in-place</th></tr></thead>
        <tbody>{shown.map((r) => <tr key={r.name} className="border-b border-faint"><td className="py-1 pr-4" lang="en">{r.name}</td>{[r.worst, r.avg, r.best].map((c, i) => <td key={i} className="pr-4 font-mono">O({c.replace("²", "²")})</td>)}<td className="pr-4">{tick(r.stable)}</td><td className="pr-4 font-mono">{r.ext}</td><td>{tick(r.inplace)}</td></tr>)}</tbody></table></div>
      <p className="mt-2 text-sm text-ink-soft">I = internal (เรียงในหน่วยความจำ) E = external (เรียงข้อมูลที่เก็บบนดิสก์ mergesort เป็นตัวที่เหมาะ) คัดจากตารางในสไลด์หน้า 59 ทั้งหมด</p>
    </div>
  );
}
