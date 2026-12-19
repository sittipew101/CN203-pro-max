"use client";

import { useMemo, useState } from "react";
import { avlCode, build, insert, levelOrder, remove, shape, tree, type AvlFn, type AvlState, type N, type Spec, type Tie } from "@/lib/algorithms/avl";
import type { Step } from "@/lib/algorithms/step";
import { CodePlayer, Field, PlayerForm, type Chip } from "./CodePlayer";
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
  const [text, setText] = useState(treeText(first.tree));
  const [preset, setPreset] = useState(list.indexOf(first));
  const [run, setRun] = useState<{ root: N | null; op: "insert" | "remove"; k: number; tie: Tie; label: string }>({ root: tree(first.tree), op: first.op, k: first.k, tie: first.tie ?? "single", label: first.label });
  const [op, setOp] = useState<"insert" | "remove">(first.op);
  const [kText, setKText] = useState(String(first.k));
  const [tie, setTie] = useState<Tie>(first.tie ?? "single");
  const [error, setError] = useState<string | null>(null);
  const [k, setK] = useState(0);

  const steps = useMemo(() => (run.op === "insert" ? insert(run.root, run.k) : remove(run.root, run.k, run.tie)), [run]);
  const last = steps.length - 1;
  const i = Math.min(k, last);
  const step = steps[i];

  function go(root: N | null, o: "insert" | "remove", kv: string, t: Tie, label: string) {
    const n = Number(kv);
    if (kv.trim() === "" || !Number.isInteger(n) || n < MIN_KEY || n > MAX_KEY) { setError(`ค่าของ ${o} ต้องเป็นจำนวนเต็ม ${MIN_KEY} ถึง ${MAX_KEY}`); return false; }
    setError(null);
    setRun({ root, op: o, k: n, tie: t, label }); setK(0);
    document.getElementById(id)?.scrollIntoView({ block: "start" });
    return true;
  }
  function custom() {
    const cur = list[preset];
    // ไม่ได้แก้อะไรเลย เล่นตัวอย่างเดิมต่อ
    if (cur && text === treeText(cur.tree) && op === cur.op && kText === String(cur.k) && tie === (cur.tie ?? "single")) return pick(preset);
    const p = parseKeys(text);
    if (!p.ok) { setError(p.error); return; }
    if (go(build(p.keys), op, kText, tie, "ต้นไม้ของคุณ")) setPreset(-1);
  }
  function pick(i: number) {
    const p = list[i];
    setOp(p.op); setKText(String(p.k)); setTie(p.tie ?? "single"); setText(treeText(p.tree));
    if (go(tree(p.tree), p.op, String(p.k), p.tie ?? "single", p.label)) setPreset(i);
  }

  const tags: Record<number, string> = {};
  for (const r of ["w", "z", "y", "x"] as const) { const v = step.state.roles[r]; if (v !== undefined) tags[v] = r; }
  const ids = Object.values(step.state.roles).filter((v): v is number => v !== undefined);
  const kind = kindOf(step, i === last);
  const code = avlCode[step.code as AvlFn];
  const counters: [string, string | number][] = [["หมุนแล้ว", step.vars.rotations ?? 0], ["case", step.vars.case ?? "–"]];
  const shown = ["k", "w", "v", "h", "BF", "z", "y", "x", "successor"].filter((n) => n in step.vars);

  const sel = "field font-mono text-base";
  const input = (
    <PlayerForm id={id} onSubmit={custom} presets={list} preset={preset} onPick={pick}
      hint={<>ต้นไม้เริ่มต้น: key ที่ insert ตามลำดับ ไม่เกิน {MAX_START} ตัว ค่า {MIN_KEY} ถึง {MAX_KEY} คั่นด้วยจุลภาค</>} error={error}>
      <Field label="ต้นไม้" value={text} onChange={(e) => setText(e.target.value)} placeholder="เช่น 10, 20, 30" aria-invalid={!!error} className="w-48" />
      <select aria-label="ทำอะไร" value={op} onChange={(e) => setOp(e.target.value as "insert" | "remove")} className={sel}><option value="insert">insert</option><option value="remove">remove</option></select>
      <Field label="key" value={kText} onChange={(e) => setKText(e.target.value)} inputMode="numeric" className="w-20" />
      {op === "remove" && <select aria-label="ถ้า y มี BF 0" value={tie} onChange={(e) => setTie(e.target.value as Tie)} className="field text-base"><option value="single">BF 0: หมุนเดี่ยว</option><option value="double">BF 0: หมุนคู่</option></select>}
    </PlayerForm>
  );

  return (
    <CodePlayer id={id} label={`ตัวเล่น ${run.op === "insert" ? "avlInsert" : "avlRemove"}`} code={[...code]} codeName={step.code} line={step.line} explain={step.explain} total={steps.length} k={k} setK={setK} chip={chips[kind]} counters={counters} input={input} vars={shown.map((n) => `${n}=${step.vars[n]}`).join("  ")}>
      <p className="mb-1 text-sm text-ink-soft">{run.label}: <b lang="en" className="font-mono text-ink">{run.op}({run.k})</b></p>
      <AvlViz root={step.state.root} tags={tags} focus={ids} ring={kind === "rotate" ? "dashed" : ids.length ? "solid" : null} ghost={step.state.ghost} />
    </CodePlayer>
  );
}

const treeText = (s: Spec | null) => levelOrder(s).join(", ");
export { shape };
