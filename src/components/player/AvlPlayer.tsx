"use client";

import { useMemo, useState } from "react";
import { avlCode, build, insert, remove, shape, tree, type AvlFn, type AvlState, type N, type Spec, type Tie } from "@/lib/algorithms/avl";
import type { Step } from "@/lib/algorithms/step";
import { CodePlayer, type Chip } from "./CodePlayer";
import { AvlViz } from "./AvlViz";

export const MAX_START = 14;
export const MAX_KEY = 999;
export const MIN_KEY = -99;

interface Preset { label: string; tree: Spec | null; op: "insert" | "remove"; k: number; tie?: Tie }
// ต้นไม้ของแต่ละ preset คัดจากภาพสไลด์/ข้อสอบ (ตัวเลขทั้งหมดอ่านจากภาพ)
const SLIDE_EX2: Spec = [44, [17, null, [32]], [78, [50, [48], [62]], [88]]];
export const presets: Preset[] = [
  { label: "สไลด์หน้า 9-11: insert 48 (ยังเป็น AVL)", tree: [78, [50, null, [62]], [88]], op: "insert", k: 48 },
  { label: "สไลด์หน้า 9-11: insert 55 (ไม่เป็น AVL แล้ว)", tree: [78, [50, [48], [62]], [88]], op: "insert", k: 55 },
  { label: "สไลด์หน้า 15-16: insert 92 (case 1)", tree: [36, [27, [11]], [54, [42], [71, [63], [88]]]], op: "insert", k: 92 },
  { label: "สไลด์หน้า 17-18: insert 54 (case 4)", tree: SLIDE_EX2, op: "insert", k: 54 },
  { label: "สไลด์หน้า 21-22: remove 32 (case 3)", tree: SLIDE_EX2, op: "remove", k: 32 },
  { label: "สไลด์หน้า 23-24: remove 17 (ลูกเดียว, case 3)", tree: SLIDE_EX2, op: "remove", k: 17 },
  { label: "สไลด์หน้า 25-26: remove 44 (successor 48)", tree: SLIDE_EX2, op: "remove", k: 44 },
  { label: "สไลด์หน้า 27-30: remove 78 (y มี BF 0, หมุนเดี่ยว)", tree: SLIDE_EX2, op: "remove", k: 78, tie: "single" },
  { label: "สไลด์หน้า 27-30: remove 78 (y มี BF 0, หมุนคู่)", tree: SLIDE_EX2, op: "remove", k: 78, tie: "double" },
  { label: "สไลด์หน้า 32-34: remove 9 (หมุนสองรอบ)", tree: [9, [4, [2, [1], [3]], [7, [5, null, [6]], [8]]], [11, [10], [12, null, [13]]]], op: "remove", k: 9 },
  { label: "Hw03 ข้อ 3(ก) (ข้อสอบกลางภาค 2548): insert 52", tree: [62, [44, [17], [50, [48], [54]]], [78, null, [88]]], op: "insert", k: 52 },
  { label: "Hw03 ข้อ 3(ข) (ข้อสอบกลางภาค 2548): remove 62", tree: [62, [44, [17], [50, [48], [54]]], [78, null, [88]]], op: "remove", k: 62 },
  { label: "กลางภาค 1/2552 ข้อ 5ก: insert 14", tree: [15, [4, [2, null, [3]], [10, [7], [12, null, [13]]]], [18, [16], [20, [19]]]], op: "insert", k: 14 },
  { label: "กลางภาค 1/2552 ข้อ 5ข: remove 15", tree: [15, [4, [2, null, [3]], [10, [7], [12, null, [13]]]], [18, [16], [20, [19]]]], op: "remove", k: 15 },
];

export function parseKeys(text: string): { ok: true; keys: number[] } | { ok: false; error: string } {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  const keys = parts.map(Number);
  if (keys.some((n) => !Number.isInteger(n))) return { ok: false, error: "ใส่ได้เฉพาะจำนวนเต็ม คั่นด้วยเว้นวรรคหรือจุลภาค" };
  if (keys.some((n) => n < MIN_KEY || n > MAX_KEY)) return { ok: false, error: `ค่าต้องอยู่ระหว่าง ${MIN_KEY} ถึง ${MAX_KEY}` };
  if (new Set(keys).size !== keys.length) return { ok: false, error: "ห้ามมี key ซ้ำ" };
  if (keys.length > MAX_START) return { ok: false, error: `ใส่ได้ไม่เกิน ${MAX_START} ตัว เพื่อให้ต้นไม้อ่านออกบนจอเล็ก` };
  return { ok: true, keys };
}

type Kind = "check" | "unbalanced" | "rotate" | "stop" | "other";
const chips: Record<Kind, Chip> = {
  check: { label: "ตรวจ BF", icon: "⚖", tone: "accent" },
  unbalanced: { label: "เจอ z ที่ไม่สมดุล", icon: "!", tone: "accent" },
  rotate: { label: "หมุน", icon: "↻" },
  stop: { label: "สมดุลแล้ว", icon: "✓", tone: "ok" },
  other: { label: "ทำงาน", icon: "•" },
};
function kindOf(s: Step<AvlState>, last: boolean): Kind {
  if (last) return "stop";
  if (s.explain.startsWith("หมุน")) return "rotate";
  if (s.explain.includes("เกิน ±1")) return "unbalanced";
  if (s.vars.BF !== undefined) return "check";
  return "other";
}

export function AvlPlayer({ id, defaultPreset = 0, fn }: { id: string; defaultPreset?: number; fn?: "insert" | "remove" }) {
  const list = fn ? presets.filter((p) => p.op === fn) : presets;
  const first = list[defaultPreset] ?? list[0];
  const [text, setText] = useState("");
  const [run, setRun] = useState<{ root: N | null; op: "insert" | "remove"; k: number; tie: Tie; label: string }>({ root: tree(first.tree), op: first.op, k: first.k, tie: first.tie ?? "single", label: first.label });
  const [op, setOp] = useState<"insert" | "remove">(first.op);
  const [kText, setKText] = useState(String(first.k));
  const [tie, setTie] = useState<Tie>(first.tie ?? "single");
  const [error, setError] = useState<string | null>(null);
  const [k, setK] = useState(0);
  const [open, setOpen] = useState(false);

  const steps = useMemo(() => (run.op === "insert" ? insert(run.root, run.k) : remove(run.root, run.k, run.tie)), [run]);
  const last = steps.length - 1;
  const i = Math.min(k, last);
  const step = steps[i];

  function go(root: N | null, o: "insert" | "remove", kv: string, t: Tie, label: string) {
    const n = Number(kv);
    if (kv.trim() === "" || !Number.isInteger(n) || n < MIN_KEY || n > MAX_KEY) { setError(`ค่าของ ${o} ต้องเป็นจำนวนเต็ม ${MIN_KEY} ถึง ${MAX_KEY}`); setOpen(true); return; }
    setError(null); setOpen(false);
    setRun({ root, op: o, k: n, tie: t, label }); setK(0);
    document.getElementById(id)?.scrollIntoView({ block: "start" });
  }
  function custom() {
    const p = parseKeys(text);
    if (!p.ok) { setError(p.error); setOpen(true); return; }
    go(build(p.keys), op, kText, tie, "ต้นไม้ของคุณ");
  }
  function pick(p: Preset) {
    setOp(p.op); setKText(String(p.k)); setTie(p.tie ?? "single"); setText(inorderText(p.tree));
    go(tree(p.tree), p.op, String(p.k), p.tie ?? "single", p.label);
  }

  const tags: Record<number, string> = {};
  for (const r of ["w", "z", "y", "x"] as const) { const v = step.state.roles[r]; if (v !== undefined) tags[v] = r; }
  const ids = Object.values(step.state.roles).filter((v): v is number => v !== undefined);
  const kind = kindOf(step, i === last);
  const code = avlCode[step.code as AvlFn];
  const counters: [string, string | number][] = [["หมุนแล้ว", step.vars.rotations ?? 0], ["case", step.vars.case ?? "–"]];
  const shown = ["k", "w", "v", "h", "BF", "z", "y", "x", "successor"].filter((n) => n in step.vars);

  const input = (
    <details id={`${id}-input`} open={open} onToggle={(e) => setOpen(e.currentTarget.open)} className="scroll-mt-4 rounded-2xl border-[1.5px] border-line bg-card">
      <summary className="flex min-h-12 cursor-pointer items-center px-4 font-semibold">ใส่ต้นไม้เอง หรือเลือกตัวอย่าง</summary>
      <form onSubmit={(e) => { e.preventDefault(); custom(); }} className="border-t border-faint p-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="min-w-0 flex-1 basis-56 text-sm font-semibold">
            key ที่ insert ตามลำดับเพื่อสร้างต้นไม้เริ่มต้น (ไม่เกิน {MAX_START} ตัว ค่า {MIN_KEY} ถึง {MAX_KEY})
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="เช่น 10, 20, 30" autoComplete="off" spellCheck={false} aria-invalid={!!error} className="mt-1 block min-h-11 w-full rounded-xl border-[1.5px] border-line bg-paper px-3 font-mono text-base" />
          </label>
          <label className="text-sm font-semibold">
            ทำอะไร
            <select value={op} onChange={(e) => setOp(e.target.value as "insert" | "remove")} className="mt-1 block min-h-11 rounded-xl border-[1.5px] border-line bg-paper px-3 font-mono text-base"><option value="insert">insert</option><option value="remove">remove</option></select>
          </label>
          <label className="w-24 text-sm font-semibold">
            key
            <input value={kText} onChange={(e) => setKText(e.target.value)} inputMode="numeric" autoComplete="off" className="mt-1 block min-h-11 w-full rounded-xl border-[1.5px] border-line bg-paper px-3 font-mono text-base" />
          </label>
          {op === "remove" && (
            <label className="text-sm font-semibold">
              ถ้า y มี BF 0
              <select value={tie} onChange={(e) => setTie(e.target.value as Tie)} className="mt-1 block min-h-11 rounded-xl border-[1.5px] border-line bg-paper px-3 text-base"><option value="single">หมุนเดี่ยว</option><option value="double">หมุนคู่ (ถ้าใช้ได้)</option></select>
            </label>
          )}
          <button className="min-h-11 rounded-xl border-[1.5px] border-on-accent bg-accent px-5 font-semibold text-on-accent hover:brightness-105">เริ่ม</button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-ink-soft">ตัวอย่าง</span>
          {list.map((p) => <button key={p.label} type="button" onClick={() => pick(p)} className="min-h-11 rounded-xl border-[1.5px] border-line px-3 font-medium hover:bg-accent-soft">{p.label}</button>)}
        </div>
        {error && <p role="alert" className="mt-3 rounded-xl border-[1.5px] border-bad p-3 text-bad"><span aria-hidden>✗ </span>{error}</p>}
      </form>
    </details>
  );

  return (
    <CodePlayer id={id} label={`ตัวเล่น ${run.op === "insert" ? "avlInsert" : "avlRemove"}`} code={[...code]} codeName={step.code} line={step.line} explain={step.explain} total={steps.length} k={k} setK={setK} chip={chips[kind]} counters={counters} input={input} vars={shown.map((n) => `${n}=${step.vars[n]}`).join("  ")}>
      <p className="mb-1 text-sm text-ink-soft">{run.label}: <b lang="en" className="font-mono text-ink">{run.op}({run.k})</b></p>
      <AvlViz root={step.state.root} tags={tags} focus={ids} ring={kind === "rotate" ? "dashed" : ids.length ? "solid" : null} ghost={step.state.ghost} />
    </CodePlayer>
  );
}

const inorderText = (s: Spec | null) => { const keys: number[] = []; const pre = (n: Spec | null | undefined) => { if (n) { keys.push(n[0]); pre(n[1]); pre(n[2]); } }; pre(s); return keys.join(", "); };
export { shape };
