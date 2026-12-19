"use client";

import { useMemo, useState } from "react";
import { buildMaxHeap, finalState, heapCode, type HeapFn } from "@/lib/algorithms/heap";
import { heapPink, MAX_NODES, MAX_VALUE, MIN_VALUE, parseHeapArgs, runHeap, stepKind, type StepKind } from "@/lib/algorithms/heapPlayer";
import { CodePlayer, Field, PlayerForm, type Chip } from "./CodePlayer";
import { HeapViz, type Phase, type Tags } from "./HeapViz";

const HW02_A = [4, 1, 3, 2, 16, 9, 10, 14, 8, 7];
// Hw02 ข้อ 1(ข): หลัง buildMaxHeap, removeMax ย้ายตัวท้ายขึ้นเป็น root แล้วเรียก maxHeapify(A, 0) คำนวณจากเอนจิน
const HW02_HEAP = finalState(buildMaxHeap(HW02_A)).a;
const HW02_ROOT = [HW02_HEAP.at(-1)!, ...HW02_HEAP.slice(1, -1)];

interface Preset { label: string; a: number[]; arg?: number }
const presets: Record<HeapFn, Preset[]> = {
  maxHeapify: [
    { label: "สไลด์หน้า 15", a: [1, 7, 6, 2, 5], arg: 0 },
    { label: "Hw02 ข้อ 1: removeMax เรียก maxHeapify(A, 0)", a: HW02_ROOT, arg: 0 },
  ],
  buildMaxHeap: [
    { label: "สไลด์หน้า 23", a: [1, 2, 7, 14, 8, 16] },
    { label: "Hw02 ข้อ 1(ก)", a: HW02_A },
    { label: "กลางภาค 2/2565 ข้อ 2", a: [6, 3, 5, 4, 18, 11, 12, 16, 10, 9] },
  ],
  insert: [{ label: "สไลด์หน้า 9-12: insert 10", a: [9, 7, 6, 2, 5], arg: 10 }],
  removeMax: [
    { label: "สไลด์หน้า 13-17", a: [9, 7, 6, 2, 5, 1] },
    { label: "Hw02 ข้อ 1(ข)", a: HW02_HEAP },
  ],
  heapSort: [
    { label: "สไลด์หน้า 22-25", a: [1, 2, 7, 14, 8, 16] },
    { label: "Hw02 ข้อ 1 (array โจทย์)", a: HW02_A },
  ],
};

const extraField: Partial<Record<HeapFn, string>> = { maxHeapify: "i", insert: "key" };
const defaultExtra = (p: Preset) => (p.arg === undefined ? "" : String(p.arg));

const phaseInfo: Record<StepKind, Chip> = {
  compare: { label: "จังหวะเทียบ", icon: "⚖", tone: "accent" },
  skip: { label: "ไม่ได้เทียบ", icon: "∅" },
  swap: { label: "จังหวะสลับ", icon: "⇄" },
  shift: { label: "เลื่อนพ่อลง", icon: "↓" },
  call: { label: "เรียกซ้ำ", icon: "↳" },
  enter: { label: "เริ่มเรียก", icon: "▶" },
  stop: { label: "หยุด", icon: "✓", tone: "ok" },
  other: { label: "คำนวณ", icon: "•" },
};

export function HeapPlayer({ fn, id }: { fn: HeapFn; id: string }) {
  const first = presets[fn][0];
  const [text, setText] = useState(first.a.join(", "));
  const [extra, setExtra] = useState(defaultExtra(first));
  const [run, setRun] = useState({ a: first.a, arg: first.arg ?? 0 });
  const [error, setError] = useState<{ msg: string; a?: number[]; bad?: number[] } | null>(null);
  const [k, setK] = useState(0);
  const [preset, setPreset] = useState(0);

  const steps = useMemo(() => runHeap(fn, run.a, run.arg), [fn, run]);
  const last = steps.length - 1;
  const step = steps[Math.min(k, last)];

  function start(t: string, x: string, from: number) {
    const p = parseHeapArgs(fn, t, x);
    if (!p.ok) {
      setError({ msg: p.error, a: p.a, bad: p.bad });
      requestAnimationFrame(() => document.getElementById(`${id}-input`)?.scrollIntoView({ block: "center" }));
      return;
    }
    setError(null);
    const cur = presets[fn][preset];
    // กดใช้ค่านี้โดยไม่ได้แก้อะไร ยังนับเป็นตัวอย่างเดิม
    const same = from === -1 && cur && p.a.join() === cur.a.join() && p.arg === (cur.arg ?? p.arg);
    setRun({ a: p.a, arg: p.arg });
    setPreset(same ? preset : from);
    setK(0);
    document.getElementById(id)?.scrollIntoView({ block: "start" });
  }

  function pick(i: number) {
    const p = presets[fn][i];
    setText(p.a.join(", "));
    setExtra(defaultExtra(p));
    start(p.a.join(","), defaultExtra(p), i);
  }

  const kind = stepKind(steps, Math.min(k, last));
  const phase: Phase = kind === "compare" || kind === "swap" || kind === "stop" ? kind : "other";
  const tags: Tags = {};
  const tag = (v: unknown, t: string) => { if (typeof v === "number" && v < step.state.n && !Number.isNaN(v) && !tags[v]?.includes(t)) (tags[v] ??= []).push(t); };
  if (step.code === "maxHeapify") for (const name of ["i", "l", "r", "largest"] as const) tag(step.vars[name], name);
  else if (step.code === "insert") tag(step.vars.p, "p");
  else if (step.code === "heapSort" || step.code === "buildMaxHeap") tag(step.vars.i, "i");
  const focus = step.focus.filter((f): f is number => typeof f === "number");
  const pink = heapPink(step.code as HeapFn, focus, step.vars);
  // ตัวสีชมพูทุกตัวต้องมีป้าย ไม่พึ่งสีอย่างเดียว
  for (const f of pink) if (!tags[f]) tag(f, f === 0 ? "root" : step.code === "insert" ? "parent" : "เทียบ");

  const counters: [string, string | number][] = [["เทียบ", step.vars.comparisons]];
  if (fn !== "insert") counters.push(["เรียก maxHeapify", step.vars.calls], ["depth", step.depth]);
  const shownVars = ["i", "l", "r", "largest", "p", "max"].filter((n) => n in step.vars && !(n === "i" && step.code === "insert"));

  const input = (
    <PlayerForm id={id} onSubmit={() => start(text, extra, -1)} presets={presets[fn]} preset={preset} onPick={(i) => pick(i)}
      hint={<>A ไม่เกิน {fn === "insert" ? MAX_NODES - 1 : MAX_NODES} ตัว ค่า {MIN_VALUE} ถึง {MAX_VALUE} คั่นด้วยจุลภาค{fn === "insert" || fn === "removeMax" ? " ต้องเป็น max-heap อยู่แล้ว" : ""}</>}
      error={error && <><p>{error.msg}</p>{error.a && <div className="mt-3 max-w-md text-ink"><HeapViz a={error.a} bad={error.bad} /></div>}</>}>
      <Field label="A" value={text} onChange={(e) => setText(e.target.value)} aria-invalid={!!error} className="w-56" />
      {extraField[fn] && <Field label={extraField[fn]} value={extra} onChange={(e) => setExtra(e.target.value)} inputMode="numeric" className="w-20" />}
    </PlayerForm>
  );

  return (
    <CodePlayer
      id={id} label={`ตัวเล่น ${fn}`} code={heapCode[step.code as HeapFn]} codeName={step.code} line={step.line} explain={step.explain}
      total={steps.length} k={k} setK={setK} chip={phaseInfo[kind]} counters={counters} input={input}
      vars={shownVars.map((n) => `${n}=${step.vars[n]}`).join("  ")}
    >
      <HeapViz a={step.state.a} n={step.state.n} focus={focus} pink={pink} phase={phase} tags={tags} />
      {step.state.held && <p lang="en" className="mt-2 font-mono text-sm"><span className="rounded-md border border-hair px-2 py-0.5">ถือ {step.state.held.key}</span> <span className="text-ink-soft">ยังไม่ได้เขียนลง A จะลงที่ index {step.state.held.at}</span></p>}
    </CodePlayer>
  );
}
