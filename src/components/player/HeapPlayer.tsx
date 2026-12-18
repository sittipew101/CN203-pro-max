"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildMaxHeap, finalState, heapCode, type HeapFn } from "@/lib/algorithms/heap";
import { MAX_NODES, MAX_VALUE, MIN_VALUE, parseHeapArgs, runHeap, stepKind, type StepKind } from "@/lib/algorithms/heapPlayer";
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
  heapSort: [{ label: "Hw02 ข้อ 1 (array โจทย์)", a: HW02_A }],
};

const extraField: Partial<Record<HeapFn, string>> = { maxHeapify: "i", insert: "ค่าที่จะ insert" };
const defaultExtra = (p: Preset) => (p.arg === undefined ? "" : String(p.arg));

const typing = (t: EventTarget | null) => t instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);

const phaseInfo: Record<StepKind, { label: string; icon: string }> = {
  compare: { label: "จังหวะเทียบ", icon: "⚖" },
  skip: { label: "ไม่ได้เทียบ", icon: "∅" },
  swap: { label: "จังหวะสลับ", icon: "⇄" },
  shift: { label: "เลื่อนพ่อลง", icon: "↓" },
  call: { label: "เรียกซ้ำ", icon: "↳" },
  enter: { label: "เริ่มเรียก", icon: "▶" },
  stop: { label: "หยุด", icon: "✓" },
  other: { label: "คำนวณ", icon: "•" },
};

// ถ้ามีตัวเล่นหลายตัวในหน้าเดียว ปุ่มลูกศรสั่งเฉพาะตัวที่ใกล้กลางจอที่สุด
function nearestToViewportCenter(me: HTMLElement | null) {
  if (!me) return false;
  const mid = window.innerHeight / 2;
  const dist = (el: Element) => { const r = el.getBoundingClientRect(); return r.top > mid ? r.top - mid : r.bottom < mid ? mid - r.bottom : 0; };
  const all = [...document.querySelectorAll("[data-heap-player]")];
  return all.reduce((best, el) => (dist(el) < dist(best) ? el : best), all[0]) === me;
}

export function HeapPlayer({ fn, id }: { fn: HeapFn; id: string }) {
  const first = presets[fn][0];
  const root = useRef<HTMLElement>(null);
  const inView = useRef(false); // ปุ่มคีย์บอร์ดทำงานเฉพาะตอนตัวเล่นนี้อยู่ในจอ ไม่ไปแย่ง Home/ลูกศรของหน้าส่วนอื่น
  const [text, setText] = useState(first.a.join(", "));
  const [extra, setExtra] = useState(defaultExtra(first));
  const [run, setRun] = useState({ a: first.a, arg: first.arg ?? 0 });
  const [error, setError] = useState<{ msg: string; a?: number[]; bad?: number[] } | null>(null);
  const [k, setK] = useState(0);
  const [open, setOpen] = useState(false);
  // แถบปุ่มจะติดขอบจอก็ต่อเมื่อตัวเล่นนี้อยู่ในจอพอสมควร ไม่งั้นแถบของตัวเล่นที่ยังไม่ถึงจะไปบังเนื้อหาด้านบน
  const [pinned, setPinned] = useState(false);

  const steps = useMemo(() => runHeap(fn, run.a, run.arg), [fn, run]);
  const last = steps.length - 1;
  const step = steps[Math.min(k, last)];

  const next = useCallback(() => setK((x) => Math.min(x + 1, last)), [last]);
  const prev = useCallback(() => setK((x) => Math.max(x - 1, 0)), []);
  const reset = useCallback(() => setK(0), []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { const v = e.intersectionRect.height >= Math.min(320, e.boundingClientRect.height * 0.5); inView.current = v; setPinned(v); }, { threshold: Array.from({ length: 21 }, (_, k) => k / 20) });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (typing(e.target) || e.ctrlKey || e.metaKey || e.altKey || !inView.current || !nearestToViewportCenter(root.current)) return;
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "Home" || e.key === "r") reset();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, reset]);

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
    root.current?.scrollIntoView({ block: "start" });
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
  if (step.code === "maxHeapify") for (const [name, t] of [["i", "i"], ["l", "l"], ["r", "r"], ["largest", "lg"]] as const) tag(step.vars[name], t);
  else if (step.code === "insert") tag(step.vars.p, "p");
  else if (step.code === "heapSort") tag(step.vars.i, "i");
  else if (step.code === "buildMaxHeap") tag(step.vars.i, "i");

  const code = heapCode[step.code as HeapFn];
  const info = phaseInfo[kind];
  const done = k >= last;
  const usesHeapify = fn !== "insert";
  const counters: [string, string | number][] = [["เทียบแล้ว", step.vars.comparisons]];
  if (usesHeapify) counters.push(["เรียก maxHeapify", step.vars.calls], ["ชั้นการเรียก (depth)", step.depth]);
  const shownVars = ["i", "l", "r", "largest", "p", "max"].filter((n) => n in step.vars && !(n === "i" && step.code === "insert"));

  return (
    <section ref={root} data-heap-player id={id} aria-label={`ตัวเล่น ${fn}`} className="mt-6 flex scroll-mt-2 flex-col">
      <div className="mt-0 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="order-2 lg:order-1">
          <pre lang="en" aria-label={`pseudocode ${step.code}`} className="overflow-x-auto rounded-2xl border-[1.5px] border-line bg-card py-3 font-mono text-[13px] leading-7 sm:text-sm">
            {code.map((line, n) => (
              <div key={n} aria-current={n === step.line ? "step" : undefined} className={`flex border-l-4 pr-4 ${n === step.line ? "border-accent bg-accent-soft font-bold" : "border-transparent"} ${line.trimStart().startsWith("//") ? "text-ink-soft" : ""}`}>
                <span aria-hidden className="w-9 shrink-0 select-none pr-3 text-right text-ink-soft">{n === 0 ? "" : n}</span>
                <code className="whitespace-pre">{line}</code>
              </div>
            ))}
          </pre>
        </div>

        <div className="order-1 min-w-0 lg:order-2">
          <div className="rounded-2xl border-[1.5px] border-line bg-card p-4">
            <p className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className={`inline-flex items-center gap-1.5 rounded-full border-[1.5px] px-3 py-0.5 text-sm font-bold ${kind === "compare" ? "border-on-accent bg-accent text-on-accent" : kind === "stop" ? "border-ok text-ok" : "border-line"}`}>
                <span aria-hidden>{info.icon}</span>{info.label}
              </span>
              <span lang="en" className="font-mono text-sm text-ink-soft">{step.code} {step.line === 0 ? "(หัวฟังก์ชัน)" : `บรรทัด ${step.line}`}</span>
            </p>
            <dl className={`mb-3 grid gap-2 text-center ${counters.length === 1 ? "grid-cols-1" : "grid-cols-3"}`}>
              {counters.map(([label, v]) => (
                <div key={label} className="rounded-lg border border-faint px-1 py-1">
                  <dt className="text-[11px] leading-tight text-ink-soft">{label}</dt>
                  <dd className="font-mono text-xl font-bold leading-snug">{v}</dd>
                </div>
              ))}
            </dl>
            <HeapViz a={step.state.a} n={step.state.n} focus={step.focus.filter((f): f is number => typeof f === "number")} phase={phase} tags={tags} />
            {step.state.held && <p lang="en" className="mt-3 font-mono text-sm"><span className="rounded-md border-[1.5px] border-line px-2 py-0.5">ถือ {step.state.held.key}</span> <span className="text-ink-soft">ยังไม่ได้เขียนลง A จะลงที่ index {step.state.held.at}</span></p>}
          </div>
          <p lang="en" className="mt-3 font-mono text-sm text-ink-soft">{shownVars.map((n) => `${n}=${step.vars[n]}`).join("  ")}{kind !== "other" && step.code === "maxHeapify" && Object.keys(tags).length > 0 && <span className="block text-xs">lg = largest</span>}</p>
        </div>
      </div>

      <details id={`${id}-input`} open={open} onToggle={(e) => setOpen(e.currentTarget.open)} className="order-1 mt-6 scroll-mt-4 rounded-2xl border-[1.5px] border-line bg-card lg:order-first lg:mb-6 lg:mt-0">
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

      <div className={`${pinned ? "sticky bottom-0 z-20" : ""} order-2 -mx-5 mt-6 border-t-[1.5px] border-line bg-paper px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3`}>
        <p aria-live="polite" aria-atomic className="mx-auto mb-2 flex h-[5.25rem] max-w-xl items-center overflow-y-auto rounded-xl bg-card px-3 py-1.5 text-sm leading-snug sm:h-[3.5rem] sm:text-base">{step.explain}</p>
        <div className="mx-auto flex max-w-xl items-center gap-2">
          <button onClick={prev} disabled={k === 0} className="min-h-12 flex-1 rounded-xl border-[1.5px] border-line bg-card font-semibold disabled:opacity-40"><span aria-hidden>← </span>ถอยหลัง</button>
          <button onClick={next} disabled={done} className="min-h-12 flex-[1.6] rounded-xl border-[1.5px] border-on-accent bg-accent font-bold text-on-accent hover:brightness-105 disabled:opacity-40">เดินหน้า<span aria-hidden> →</span></button>
          <button onClick={reset} disabled={k === 0} className="min-h-12 flex-1 rounded-xl border-[1.5px] border-line bg-card font-semibold disabled:opacity-40">เริ่มใหม่</button>
        </div>
        <p className="mt-1 text-center text-xs text-ink-soft">step {Math.min(k, last) + 1} จาก {steps.length}<span className="hidden sm:inline"> · กดลูกศรซ้าย/ขวาได้ Home หรือ r เพื่อเริ่มใหม่</span></p>
      </div>
    </section>
  );
}
