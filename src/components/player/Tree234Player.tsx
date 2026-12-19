"use client";

import { useMemo, useState } from "react";
import { build, code234, finalTree, insertBU, insertTD, removeBU, removeTD, search, type S234, type Spec, type T } from "@/lib/algorithms/tree234";
import type { Step } from "@/lib/algorithms/step";
import { CodePlayer, Field, PlayerForm, type Chip } from "./CodePlayer";
import { levelsText, parseLevels } from "@/lib/algorithms/levels";
import { TreeViz234 } from "./TreeViz234";

export type Op234 = "insertBU" | "insertTD" | "removeBU" | "removeTD" | "search";
export const OP_LABEL: Record<Op234, string> = { insertBU: "insert (bottom-up)", insertTD: "insert (top-down)", removeBU: "delete (bottom-up)", removeTD: "delete (top-down)", search: "search" };
const RUN: Record<Op234, (t: T | null, k: number) => Step<S234>[]> = { insertBU, insertTD, removeBU, removeTD, search };
export const MAX_START = 16;
export const MIN_KEY = -99;
export const MAX_KEY = 999;

interface Preset { label: string; tree: Spec | null; op: Op234; k: number }
// ต้นไม้ของแต่ละ preset คัดจากภาพสไลด์ Lec03B, Hw04 และเอกสาร TopDownDeletion
const S25: Spec = [[10, 15, 24], [[2, 8]], [[12]], [[18]], [[27, 32, 35]]];
const HW4_4: Spec = [[30, 50, 70], [[10, 15, 25]], [[35, 40]], [[60]], [[80, 84, 87]]];
const HW4_3: Spec = [[12], [[2, 7, 10], [[1]], [[3, 4, 5]], [[9]], [[11]]], [[15], [[14]], [[17]]]];
export const presets: Preset[] = [
  { label: "สไลด์หน้า 17: insert 27 (ไม่ล้น)", tree: [[15, 24], [[12]], [[18]], [[32, 35]]], op: "insertBU", k: 27 },
  { label: "สไลด์หน้า 20: insert 15 ใส่ต่อจาก 4 6 12 (Ex1)", tree: [[4, 6, 12]], op: "insertBU", k: 15 },
  { label: "สไลด์หน้า 17-19: insert 30 (bottom-up, split)", tree: [[15, 24], [[12]], [[18]], [[27, 32, 35]]], op: "insertBU", k: 30 },
  { label: "สไลด์หน้า 21: insert 10 (split สองชั้น)", tree: [[5, 12, 15], [[3, 4]], [[6, 8, 11]], [[13, 14]], [[17]]], op: "insertBU", k: 10 },
  { label: "Hw04 ข้อ 3 (กลางภาค 2547): insert 6 bottom-up", tree: HW4_3, op: "insertBU", k: 6 },
  { label: "สไลด์หน้า 25-26: insert 30 (top-down)", tree: S25, op: "insertTD", k: 30 },
  { label: "Hw04 ข้อ 4ก (ปลายภาค 2555): insert 20 top-down", tree: HW4_4, op: "insertTD", k: 20 },
  { label: "สไลด์หน้า 27: delete 24 (แทนด้วย successor)", tree: S25, op: "removeBU", k: 24 },
  { label: "สไลด์หน้า 29: delete 10 (transfer)", tree: [[4, 9], [[2]], [[6, 8]], [[10]]], op: "removeBU", k: 10 },
  { label: "สไลด์หน้า 30: delete 15 (fusion)", tree: [[9, 14], [[2, 5, 7]], [[10]], [[15]]], op: "removeBU", k: 15 },
  { label: "สไลด์หน้า 31: delete 14 (fusion ต่อเนื่อง)", tree: [[11], [[6], [[5]], [[8, 10]]], [[15], [[14]], [[17]]]], op: "removeBU", k: 14 },
  { label: "Hw04 ข้อ 5 (กลางภาค 2547): delete 17 bottom-up", tree: HW4_3, op: "removeBU", k: 17 },
  { label: "Hw04 ข้อ 6 (ปลายภาค 2548): delete 2 bottom-up", tree: [[4], [[2], [[1]], [[3]]], [[6, 8], [[5]], [[7]], [[9]]]], op: "removeBU", k: 2 },
  { label: "TopDownDeletion: delete 40 top-down", tree: [[40], [[20], [[14], [[10]], [[18]]], [[32], [[25]], [[33]]]], [[50], [[43], [[42]], [[47]]], [[62, 70, 79], [[57, 60]], [[66]], [[74]], [[81]]]]], op: "removeTD", k: 40 },
  { label: "Hw04 ข้อ 4ข: insert 90 ลงผลของข้อ ก (top-down)", tree: [[50], [[15, 30], [[10]], [[20, 25]], [[35, 40]]], [[70], [[60]], [[80, 84, 87]]]], op: "insertTD", k: 90 },
  { label: "ตัวอย่างของเรา บนต้นไม้หน้า 14: search 35", tree: [[10, 15, 24], [[2, 8]], [[12]], [[18]], [[32, 35]]], op: "search", k: 35 },
  { label: "ตัวอย่างของเรา บนต้นไม้หน้า 14: search 17 (ไม่เจอ)", tree: [[10, 15, 24], [[2, 8]], [[12]], [[18]], [[32, 35]]], op: "search", k: 17 },
];

export function parseKeys(text: string): { ok: true; keys: number[] } | { ok: false; error: string } {
  const keys = text.split(/[\s,]+/).filter(Boolean).map(Number);
  if (keys.some((n) => !Number.isInteger(n))) return { ok: false, error: "ใส่ได้เฉพาะจำนวนเต็ม คั่นด้วยเว้นวรรคหรือจุลภาค" };
  if (keys.some((n) => n < MIN_KEY || n > MAX_KEY)) return { ok: false, error: `ค่าต้องอยู่ระหว่าง ${MIN_KEY} ถึง ${MAX_KEY}` };
  if (new Set(keys).size !== keys.length) return { ok: false, error: "ห้ามมี key ซ้ำ" };
  if (keys.length > MAX_START) return { ok: false, error: `ใส่ได้ไม่เกิน ${MAX_START} ตัว เพื่อให้ต้นไม้อ่านออกบนจอเล็ก` };
  return { ok: true, keys };
}

type Kind = "split" | "transfer" | "fusion" | "bad" | "stop" | "other";
const chips: Record<Kind, Chip> = {
  split: { label: "split", icon: "✂", tone: "accent" },
  transfer: { label: "transfer", icon: "⇄", tone: "accent" },
  fusion: { label: "fusion", icon: "⊕", tone: "accent" },
  bad: { label: "ล้น/ขาด", icon: "!", tone: "accent" },
  stop: { label: "เสร็จ", icon: "✓", tone: "ok" },
  other: { label: "ทำงาน", icon: "•" },
};
const starts = (s: Step<S234>, w: string) => s.explain.startsWith(w);
function kindOf(s: Step<S234>, last: boolean): Kind {
  if (starts(s, "split")) return "split";
  if (starts(s, "transfer")) return "transfer";
  if (starts(s, "fusion")) return "fusion";
  if (s.state.bad.length) return "bad";
  return last ? "stop" : "other";
}

const MAX_LEVELS = 24; // ตัวอย่าง TopDownDeletion มี 20 key
const treeText = (t: Spec | null) => (t ? levelsText(t) : "");
/** ต้นไม้ที่พิมพ์เองทีละชั้น: ทุก node มี 1-3 key เป็นจำนวนเต็มในช่วง และรวมไม่เกิน MAX_START ตัว */
function checkSpec(spec: Spec): string | null {
  const all: number[][] = [];
  const walk = (n: Spec) => { all.push(n[0]); (n.slice(1) as Spec[]).forEach(walk); };
  walk(spec);
  const keys = all.flat();
  if (keys.some((x) => !Number.isInteger(x) || x < MIN_KEY || x > MAX_KEY)) return `key ต้องเป็นจำนวนเต็ม ${MIN_KEY} ถึง ${MAX_KEY}`;
  if (all.some((n) => n.length > 3)) return "node ของ 2-3-4 tree มี key ได้ไม่เกิน 3 ตัว";
  if (keys.length > MAX_LEVELS) return `เขียนทีละชั้นได้ไม่เกิน ${MAX_LEVELS} key`;
  return null;
}

export function Tree234Player({ id, defaultPreset = 0, fns }: { id: string; defaultPreset?: number; fns?: Op234[] }) {
  const list = fns ? presets.filter((p) => fns.includes(p.op)) : presets;
  const first = list[defaultPreset] ?? list[0];
  const [text, setText] = useState(treeText(first.tree));
  const [preset, setPreset] = useState(list.indexOf(first));
  const [run, setRun] = useState<{ root: T | null; op: Op234; k: number; label: string }>({ root: build(first.tree), op: first.op, k: first.k, label: first.label });
  const [op, setOp] = useState<Op234>(first.op);
  const [kText, setKText] = useState(String(first.k));
  const [error, setError] = useState<string | null>(null);
  const [k, setK] = useState(0);

  const steps = useMemo(() => RUN[run.op](run.root, run.k), [run]);
  const last = steps.length - 1;
  const i = Math.min(k, last);
  const step = steps[i];
  const kind = kindOf(step, i === last);
  const count = (w: string) => steps.slice(0, i + 1).filter((s) => starts(s, w)).length;
  const counters: [string, string | number][] = run.op === "search" ? [["ลง node", steps.slice(0, i + 1).filter((s) => starts(s, "ลง")).length]] : [["split", count("split")], ["transfer", count("transfer")], ["fusion", count("fusion")]];

  function go(root: T | null, o: Op234, kv: string, label: string) {
    const n = Number(kv);
    if (kv.trim() === "" || !Number.isInteger(n) || n < MIN_KEY || n > MAX_KEY) { setError(`ค่า key ต้องเป็นจำนวนเต็ม ${MIN_KEY} ถึง ${MAX_KEY}`); return false; }
    setError(null);
    setRun({ root, op: o, k: n, label }); setK(0);
    document.getElementById(id)?.scrollIntoView({ block: "start" });
    return true;
  }
  function custom() {
    const cur = list[preset];
    if (cur && text === treeText(cur.tree) && op === cur.op && kText === String(cur.k)) return pick(preset);
    let t: T | null = null;
    if (text.includes("|")) {
      const p = parseLevels(text, Number);
      const bad = !p.ok ? p.error : checkSpec(p.spec);
      if (bad || !p.ok) { setError(bad); return; }
      t = build(p.spec);
    } else {
      const p = parseKeys(text);
      if (!p.ok) { setError(p.error); return; }
      for (const key of p.keys) t = finalTree(insertBU(t, key));
    }
    if (go(t, op, kText, "ต้นไม้ของคุณ")) setPreset(-1);
  }
  function pick(i: number) {
    const p = list[i];
    setOp(p.op); setKText(String(p.k)); setText(treeText(p.tree));
    if (go(build(p.tree), p.op, String(p.k), p.label)) setPreset(i);
  }

  const input = (
    <PlayerForm id={id} onSubmit={custom} presets={list} preset={preset} onPick={pick}
      hint={<>ต้นไม้: key ที่ insert ตามลำดับ (ไม่เกิน {MAX_START} ตัว ค่า {MIN_KEY} ถึง {MAX_KEY}) หรือเขียนทีละชั้น ชั้นคั่นด้วย | node คั่นด้วยจุลภาค เช่น 15 24 | 12, 18, 32 35</>} error={error}>
      <Field label="ต้นไม้" value={text} onChange={(e) => setText(e.target.value)} placeholder="เช่น 10, 20, 30, 40" aria-invalid={!!error} className="w-72" />
      <select aria-label="ทำอะไร" value={op} onChange={(e) => setOp(e.target.value as Op234)} className="field text-base">
        {(fns ?? (Object.keys(OP_LABEL) as Op234[])).map((o) => <option key={o} value={o}>{OP_LABEL[o]}</option>)}
      </select>
      <Field label="key" value={kText} onChange={(e) => setKText(e.target.value)} inputMode="numeric" className="w-20" />
    </PlayerForm>
  );

  return (
    <CodePlayer id={id} label={`ตัวเล่น ${OP_LABEL[run.op]}`} code={[...code234[step.code as keyof typeof code234]]} stacked codeName={step.code} line={step.line} explain={step.explain} total={steps.length} k={k} setK={setK} chip={chips[kind]} counters={counters} input={input}>
      <p className="mb-1 text-sm text-ink-soft">{run.label}: <b lang="en" className="font-mono text-ink">{OP_LABEL[run.op]} {run.k}</b></p>
      <TreeViz234 root={step.state.root} hi={step.state.hi} bad={step.state.bad} mark={step.state.mark} />
    </CodePlayer>
  );
}
