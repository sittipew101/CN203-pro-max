"use client";

import { useMemo, useState } from "react";
import { buildMaxHeap, finalState, heapCode, type HeapFn } from "@/lib/algorithms/heap";
import { MAX_NODES, MAX_VALUE, MIN_VALUE, parseHeapArgs, runHeap, stepKind, type StepKind } from "@/lib/algorithms/heapPlayer";
import { CodePlayer, type Chip } from "./CodePlayer";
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

const extraField: Partial<Record<HeapFn, string>> = { maxHeapify: "i", insert: "ค่าที่จะ insert" };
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
  const [open, setOpen] = useState(false);

  const steps = useMemo(() => runHeap(fn, run.a, run.arg), [fn, run]);
  const last = steps.length - 1;
  const step = steps[Math.min(k, last)];

  function start(t: string, x: string) {
    const p = parseHeapArgs(fn, t, x);
    if (!p.ok) {
      setError({ msg: p.error, a: p.a, bad: p.bad });
      setOpen(true);
      requestAnimationFrame(() => document.getElementById(`${id}-input`)?.scrollIntoView({ block: "center" }));
      return;
    }
    setError(null);
    setOpen(false);
    setRun({ a: p.a, arg: p.arg });
    setK(0);
    document.getElementById(id)?.scrollIntoView({ block: "start" });
  }

  function pick(p: Preset) {
    setText(p.a.join(", "));
    setExtra(defaultExtra(p));
    start(p.a.join(","), defaultExtra(p));
  }

  const kind = stepKind(steps, Math.min(k, last));
  const phase: Phase = kind === "compare" || kind === "swap" || kind === "stop" ? kind : "other";
  const tags: Tags = {};
  const tag = (v: unknown, t: string) => { if (typeof v === "number" && v < step.state.n && !Number.isNaN(v)) (tags[v] ??= []).push(t); };
  if (step.code === "maxHeapify") for (const name of ["i", "l", "r", "largest"] as const) tag(step.vars[name], name);
  else if (step.code === "insert") tag(step.vars.p, "p");
  else if (step.code === "heapSort" || step.code === "buildMaxHeap") tag(step.vars.i, "i");

  const counters: [string, string | number][] = [["เทียบ", step.vars.comparisons]];
  if (fn !== "insert") counters.push(["เรียก maxHeapify", step.vars.calls], ["depth", step.depth]);
  const shownVars = ["i", "l", "r", "largest", "p", "max"].filter((n) => n in step.vars && !(n === "i" && step.code === "insert"));

  const input = (
    <details id={`${id}-input`} open={open} onToggle={(e) => setOpen(e.currentTarget.open)} className="scroll-mt-4 rounded-2xl border-[1.5px] border-line bg-card">
      <summary className="flex min-h-12 cursor-pointer items-center px-4 font-semibold">ใส่ array เอง หรือเลือกตัวอย่าง</summary>
      <form onSubmit={(e) => { e.preventDefault(); start(text, extra); }} className="border-t border-faint p-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="min-w-0 flex-1 basis-56 text-sm font-semibold">
            array A ({fn === "insert" ? `ไม่เกิน ${MAX_NODES - 1}` : `ไม่เกิน ${MAX_NODES}`} ตัว ค่า {MIN_VALUE} ถึง {MAX_VALUE}{fn === "insert" || fn === "removeMax" ? " ต้องเป็น max-heap อยู่แล้ว" : ""})
            <input value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" spellCheck={false} aria-invalid={!!error} className="mt-1 block min-h-11 w-full rounded-xl border-[1.5px] border-line bg-paper px-3 font-mono text-base" />
          </label>
          {extraField[fn] && (
            <label className="w-28 text-sm font-semibold">
              {extraField[fn]}
              <input value={extra} onChange={(e) => setExtra(e.target.value)} inputMode="numeric" autoComplete="off" className="mt-1 block min-h-11 w-full rounded-xl border-[1.5px] border-line bg-paper px-3 font-mono text-base" />
            </label>
          )}
          <button className="min-h-11 rounded-xl border-[1.5px] border-on-accent bg-accent px-5 font-semibold text-on-accent hover:brightness-105">เริ่ม</button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-ink-soft">ตัวอย่าง</span>
          {presets[fn].map((p) => (
            <button key={p.label} type="button" onClick={() => pick(p)} className="min-h-11 rounded-xl border-[1.5px] border-line px-3 font-medium hover:bg-accent-soft">{p.label}</button>
          ))}
        </div>
        {error && (
          <div role="alert" className="mt-3 rounded-xl border-[1.5px] border-bad p-3 text-bad">
            <p><span aria-hidden>✗ </span>{error.msg}</p>
            {error.a && <div className="mx-auto mt-3 max-w-md text-ink"><HeapViz a={error.a} bad={error.bad} /></div>}
          </div>
        )}
      </form>
    </details>
  );

  return (
    <CodePlayer
      id={id} label={`ตัวเล่น ${fn}`} code={heapCode[step.code as HeapFn]} codeName={step.code} line={step.line} explain={step.explain}
      total={steps.length} k={k} setK={setK} chip={phaseInfo[kind]} counters={counters} input={input}
      vars={shownVars.map((n) => `${n}=${step.vars[n]}`).join("  ")}
    >
      <HeapViz a={step.state.a} n={step.state.n} focus={step.focus.filter((f): f is number => typeof f === "number")} phase={phase} tags={tags} />
      {step.state.held && <p lang="en" className="mt-2 font-mono text-sm"><span className="rounded-md border-[1.5px] border-line px-2 py-0.5">ถือ {step.state.held.key}</span> <span className="text-ink-soft">ยังไม่ได้เขียนลง A จะลงที่ index {step.state.held.at}</span></p>}
    </CodePlayer>
  );
}
