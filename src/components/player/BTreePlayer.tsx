"use client";

import { useMemo, useState } from "react";
import { bBuild, bDelete, bFinal, bInsert, bSearch, btreeCode, type BCode, type BN, type BSpec, type Key, type SB } from "@/lib/algorithms/btree";
import type { Step } from "@/lib/algorithms/step";
import { CodePlayer, Field, PlayerForm, type Chip } from "./CodePlayer";
import { levelsText, parseLevels } from "@/lib/algorithms/levels";
import { BTreeViz } from "./BTreeViz";

export type OpB = "search" | "insert" | "delete";
export const OPB_LABEL: Record<OpB, string> = { search: "search", insert: "insert", delete: "delete" };
const RUN: Record<OpB, (r: BN | null, t: number, k: Key) => Step<SB>[]> = { search: bSearch, insert: bInsert, delete: bDelete };
const MAX_START = 20;
const leaf = (s: string): BSpec => [s.split(" ")];
const k3 = (...a: Key[]): Key[] => a;

export interface PresetB { label: string; t: number; tree: BSpec | null; op: OpB; k: Key }
// ต้นไม้ของแต่ละ preset คัดจากภาพสไลด์ Lec03C และเฉลย Hw06
const SLIDE5: BSpec = [["M"], [["D", "H"], leaf("B C"), leaf("F G"), leaf("J K L")], [["Q", "U", "X"], leaf("N P"), leaf("R S"), leaf("V W"), leaf("Y Z")]];
const SLIDE28: BSpec = [k3("G", "M", "P", "X"), leaf("A C D E"), leaf("J K"), leaf("N O"), leaf("R S T U V"), leaf("Y Z")];
const Q3: BSpec = [["L"], [["C", "F", "I"], leaf("A B"), leaf("D E"), leaf("G H"), leaf("J K")], [["O", "R"], leaf("M N"), leaf("P Q"), leaf("S U")]];
const Q2: BSpec = [["E", "L", "P", "T", "X"], leaf("A C"), leaf("J K"), leaf("N O"), leaf("Q R S"), leaf("U V"), leaf("Y Z")];
export const presetsB: PresetB[] = [
  { label: "สไลด์หน้า 13: search U", t: 2, tree: SLIDE5, op: "search", k: "U" },
  { label: "สไลด์หน้า 14: search E (ไม่เจอ)", t: 2, tree: SLIDE5, op: "search", k: "E" },
  { label: "สไลด์หน้า 17: ต้นไม้ว่าง ใส่ M (B-Tree-Create)", t: 2, tree: null, op: "insert", k: "M" },
  { label: "สไลด์หน้า 21: insert ตอน root เต็ม (t=4, ใส่ A เอง)", t: 4, tree: leaf("P Q R S T U V"), op: "insert", k: "A" },
  { label: "สไลด์หน้า 27: insert P ลง y ที่เต็ม (t=3, ใบข้างเคียงเราเติมเอง)", t: 3, tree: [["L", "V"], leaf("H J"), leaf("M N Q T U"), leaf("W X")], op: "insert", k: "P" },
  { label: "สไลด์หน้า 28: insert B (ไม่ split)", t: 3, tree: SLIDE28, op: "insert", k: "B" },
  { label: "สไลด์หน้า 29: insert Q (split ลูก)", t: 3, tree: [k3("G", "M", "P", "X"), leaf("A B C D E"), leaf("J K"), leaf("N O"), leaf("R S T U V"), leaf("Y Z")], op: "insert", k: "Q" },
  { label: "สไลด์หน้า 30: insert L (split root ทั้งที่ใบมีที่ว่าง)", t: 3, tree: [k3("G", "M", "P", "T", "X"), leaf("A B C D E"), leaf("J K"), leaf("N O"), leaf("Q R S"), leaf("U V"), leaf("Y Z")], op: "insert", k: "L" },
  { label: "สไลด์หน้า 31: insert F", t: 3, tree: [["P"], [["G", "M"], leaf("A B C D E"), leaf("J K L"), leaf("N O")], [["T", "X"], leaf("Q R S"), leaf("U V"), leaf("Y Z")]], op: "insert", k: "F" },
  { label: "Hw06 ข้อ 1 (ปลายภาค 2555): ใส่ 10 ต่อจาก 1-9 (t=2)", t: 2, tree: [[2, 4, 6], [[1]], [[3]], [[5]], [[7, 8, 9]]], op: "insert", k: 10 },
  { label: "สไลด์หน้า 37: delete V (1a transfer จากซ้าย)", t: 3, tree: [["T", "X"], leaf("Q R S"), leaf("U V"), leaf("Y Z")], op: "delete", k: "V" },
  { label: "สไลด์หน้า 38: delete V (1b fusion)", t: 3, tree: [["T", "X"], leaf("R S"), leaf("U V"), leaf("Y Z")], op: "delete", k: "V" },
  { label: "สไลด์หน้า 43: delete E (3a predecessor)", t: 3, tree: [["E", "I"], leaf("A B C"), leaf("F G"), leaf("J K")], op: "delete", k: "E" },
  { label: "สไลด์หน้า 43: delete E (3b successor)", t: 3, tree: [["E", "I"], leaf("A B"), leaf("F G H"), leaf("J K")], op: "delete", k: "E" },
  { label: "สไลด์หน้า 44: delete I (3c รวม y กับ z)", t: 3, tree: [["E", "I"], leaf("A B C"), leaf("F G"), leaf("J K")], op: "delete", k: "I" },
  { label: "Hw06 ข้อ 2: delete C", t: 3, tree: Q2, op: "delete", k: "C" },
  { label: "Hw06 ข้อ 2: delete P (ต่อจากการลบ C)", t: 3, tree: [["L", "P", "T", "X"], leaf("A E J K"), leaf("N O"), leaf("Q R S"), leaf("U V"), leaf("Y Z")], op: "delete", k: "P" },
  { label: "Hw06 ข้อ 2: delete V (ต่อจากการลบ P)", t: 3, tree: [["L", "Q", "T", "X"], leaf("A E J K"), leaf("N O"), leaf("R S"), leaf("U V"), leaf("Y Z")], op: "delete", k: "V" },
  { label: "Hw06 ข้อ 3ก (ปลายภาค 2548): delete L", t: 3, tree: Q3, op: "delete", k: "L" },
  { label: "Hw06 ข้อ 3ข (ปลายภาค 2548): delete K (ต่อจากข้อ ก)", t: 3, tree: [["K"], [["C", "F"], leaf("A B"), leaf("D E"), leaf("G H I J")], [["O", "R"], leaf("M N"), leaf("P Q"), leaf("S U")]], op: "delete", k: "K" },
  { label: "Hw06 ข้อ 4 (ปลายภาค 2549): delete Q", t: 3, tree: Q3, op: "delete", k: "Q" },
];

export function parseKeysB(text: string): { ok: true; keys: Key[] } | { ok: false; error: string } {
  const raw = text.split(/[\s,]+/).filter(Boolean);
  if (raw.length > MAX_START) return { ok: false, error: `ใส่ได้ไม่เกิน ${MAX_START} ตัว` };
  const nums = raw.every((r) => /^-?\d+$/.test(r));
  const letters = raw.every((r) => /^[A-Za-z]{1,2}$/.test(r));
  if (!nums && !letters) return { ok: false, error: "ใส่ได้เฉพาะจำนวนเต็มทั้งหมด หรือตัวอักษรอังกฤษ 1-2 ตัวทั้งหมด (ห้ามปนกัน)" };
  const keys: Key[] = nums ? raw.map(Number) : raw.map((r) => r.toUpperCase());
  if (new Set(keys).size !== keys.length) return { ok: false, error: "ห้ามมี key ซ้ำ" };
  return { ok: true, keys };
}

type Kind = "split" | "transfer" | "fusion" | "bad" | "stop" | "other";
const chips: Record<Kind, Chip> = {
  split: { label: "split", icon: "✂", tone: "accent" },
  transfer: { label: "transfer", icon: "⇄", tone: "accent" },
  fusion: { label: "fusion", icon: "⊕", tone: "accent" },
  bad: { label: "เล็ก/เต็ม", icon: "!", tone: "accent" },
  stop: { label: "เสร็จ", icon: "✓", tone: "ok" },
  other: { label: "ทำงาน", icon: "•" },
};
const kindOf = (s: Step<SB>, last: boolean): Kind => (s.code === "splitChild" ? "split" : s.code === "keyFromLeft" || s.code === "keyFromRight" ? "transfer" : s.code === "joinNodes" ? "fusion" : s.state.bad.length ? "bad" : last ? "stop" : "other");
const EXTRA: Record<BCode, string> = { search: "search", create: "create", splitChild: "splitChild", insert: "insert", insertNonfull: "insertNonfull", delete: "delete", keyFromLeft: "keyFromLeft", keyFromRight: "keyFromRight", keydel: "keydel", joinNodes: "joinNodes", delNonmin: "delNonmin", delPred: "delPred", delSucc: "delSucc" };

const treeText = (t: BSpec | null) => (t ? levelsText(t) : "");
/** ต้นไม้ที่พิมพ์เองทีละชั้น: ชนิด key เดียวกันทั้งต้น root มี 1 ถึง 2t-1 key, node อื่นมี t-1 ถึง 2t-1 */
function checkSpecB(spec: BSpec, t: number): string | null {
  const all: Key[][] = [];
  const walk = (n: BSpec, root: boolean): string | null => {
    all.push(n[0]);
    if (n[0].length > 2 * t - 1 || (!root && n[0].length < t - 1)) return `เมื่อ t = ${t} node ต้องมี ${t - 1} ถึง ${2 * t - 1} key (root มีน้อยกว่านั้นได้)`;
    for (const c of n.slice(1) as BSpec[]) { const e = walk(c, false); if (e) return e; }
    return null;
  };
  const e = walk(spec, true);
  if (e) return e;
  const keys = all.flat();
  if (!keys.every((x) => typeof x === "number") && !keys.every((x) => typeof x === "string" && /^[A-Z]{1,2}$/.test(x))) return "ใส่ได้เฉพาะจำนวนเต็มทั้งหมด หรือตัวอักษรอังกฤษ 1-2 ตัวทั้งหมด (ห้ามปนกัน)";
  if (keys.length > 30) return "เขียนทีละชั้นได้ไม่เกิน 30 key";
  return null;
}

export function BTreePlayer({ id, defaultPreset = 0, ops }: { id: string; defaultPreset?: number; ops?: OpB[] }) {
  const list = ops ? presetsB.filter((p) => ops.includes(p.op)) : presetsB;
  const first = list[defaultPreset] ?? list[0];
  const [text, setText] = useState(treeText(first.tree));
  const [preset, setPreset] = useState(list.indexOf(first));
  const [run, setRun] = useState<{ root: BN | null; t: number; op: OpB; k: Key; label: string }>({ root: bBuild(first.tree), t: first.t, op: first.op, k: first.k, label: first.label });
  const [op, setOp] = useState<OpB>(first.op);
  const [t, setT] = useState(first.t);
  const [kText, setKText] = useState(String(first.k));
  const [error, setError] = useState<string | null>(null);
  const [k, setK] = useState(0);

  const steps = useMemo(() => RUN[run.op](run.root, run.t, run.k), [run]);
  const last = steps.length - 1;
  const i = Math.min(k, last);
  const step = steps[i];
  const kind = kindOf(step, i === last);
  const upto = steps.slice(0, i + 1);
  const n = (f: (s: Step<SB>) => boolean) => upto.filter(f).length;
  const counters: [string, string | number][] = [
    ["disk-read", step.vars.read],
    ["disk-write", step.vars.write],
    ...(run.op === "insert" ? ([["split", n((s) => s.code === "splitChild")]] as [string, number][]) : run.op === "delete" ? ([["transfer", n((s) => s.code === "keyFromLeft" || s.code === "keyFromRight")], ["fusion", n((s) => s.code === "joinNodes")]] as [string, number][]) : []),
  ];

  function go(root: BN | null, tt: number, o: OpB, kv: string, label: string) {
    const kt = kv.trim();
    if (!kt) { setError("ใส่ key ที่จะ search, insert หรือ delete"); return false; }
    const key: Key = /^-?\d+$/.test(kt) ? Number(kt) : kt.toUpperCase();
    const sample = root ? bFirstKey(root) : null;
    if (sample !== null && typeof sample !== typeof key) { setError("ชนิดของ key ต้องตรงกับต้นไม้ (ตัวเลขทั้งหมด หรือตัวอักษรทั้งหมด)"); return false; }
    setError(null);
    setRun({ root, t: tt, op: o, k: key, label }); setK(0);
    document.getElementById(id)?.scrollIntoView({ block: "start" });
    return true;
  }
  function custom() {
    const cur = list[preset];
    if (cur && text === treeText(cur.tree) && t === cur.t && op === cur.op && kText === String(cur.k)) return pick(preset);
    let r: BN | null = null;
    if (text.includes("|")) {
      const p = parseLevels(text, (x) => (/^-?\d+$/.test(x) ? Number(x) : x.toUpperCase()));
      const bad = !p.ok ? p.error : checkSpecB(p.spec, t);
      if (bad || !p.ok) { setError(bad); return; }
      r = bBuild(p.spec);
    } else {
      const p = parseKeysB(text);
      if (!p.ok) { setError(p.error); return; }
      for (const key of p.keys) r = bFinal(bInsert(r, t, key));
    }
    if (go(r, t, op, kText, `ต้นไม้ของคุณ (t = ${t})`)) setPreset(-1);
  }
  function pick(i: number) {
    const p = list[i];
    setOp(p.op); setKText(String(p.k)); setT(p.t); setText(treeText(p.tree));
    if (go(bBuild(p.tree), p.t, p.op, String(p.k), p.label)) setPreset(i);
  }

  const input = (
    <PlayerForm id={id} onSubmit={custom} presets={list} preset={preset} onPick={pick}
      hint={<>ต้นไม้: key ที่ insert ตามลำดับ (ไม่เกิน {MAX_START} ตัว ตัวเลขทั้งหมดหรือตัวอักษรทั้งหมด) หรือเขียนทีละชั้น ชั้นคั่นด้วย | node คั่นด้วยจุลภาค เช่น M | D H, Q U X | B C, F G, J K L, N P, R S, V W, Y Z</>} error={error}>
      <Field label="ต้นไม้" value={text} onChange={(e) => setText(e.target.value)} placeholder="เช่น 10, 20, 30 หรือ G M P X" aria-invalid={!!error} className="w-72" />
      <label className="flex items-center gap-2 font-display font-semibold">t
        <select value={t} onChange={(e) => setT(Number(e.target.value))} className="field text-base">{[2, 3, 4].map((v) => <option key={v} value={v}>{v}</option>)}</select>
      </label>
      <select aria-label="ทำอะไร" value={op} onChange={(e) => setOp(e.target.value as OpB)} className="field text-base">
        {(ops ?? (Object.keys(OPB_LABEL) as OpB[])).map((o) => <option key={o} value={o}>{OPB_LABEL[o]}</option>)}
      </select>
      <Field label="key" value={kText} onChange={(e) => setKText(e.target.value)} className="w-20" />
    </PlayerForm>
  );

  const name = EXTRA[step.code as BCode];
  return (
    <CodePlayer id={id} label={`ตัวเล่น B-tree ${OPB_LABEL[run.op]}`} code={[...btreeCode[name as BCode]]} stacked codeName={step.code} line={step.line} explain={step.explain} total={steps.length} k={k} setK={setK} chip={chips[kind]} counters={counters} input={input}>
      <p className="mb-1 text-sm text-ink-soft">{run.label}: <b lang="en" className="font-mono text-ink">{OPB_LABEL[run.op]} {run.k}</b> <span lang="en" className="font-mono">(t = {run.t})</span></p>
      <BTreeViz root={step.state.root} hi={step.state.hi} bad={step.state.bad} mark={step.state.mark} />
    </CodePlayer>
  );
}

const bFirstKey = (n: BN): Key | null => (n.keys.length ? n.keys[0] : n.kids[0] ? bFirstKey(n.kids[0]) : null);
