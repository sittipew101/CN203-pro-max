"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { buildMaxHeap, finalState, heapCode, maxHeapify } from "@/lib/algorithms/heap";
import { findHeapViolation, isCompareStep, MAX_NODES, MAX_VALUE, MIN_VALUE, parseHeapInput } from "@/lib/algorithms/heapPlayer";
import { HeapViz, type Phase, type Tags } from "./HeapViz";

const SLIDE = [1, 7, 6, 2, 5];
// Hw02 ข้อ 1: buildMaxHeap แล้ว removeMax ตัวที่ขึ้นมาเป็น root คือ node สุดท้ายของ heap ก่อนหน้า คำนวณจากเอนจิน ไม่ได้คัดผลจากเฉลย
const HW02 = (() => {
  const heap = finalState(buildMaxHeap([4, 1, 3, 2, 16, 9, 10, 14, 8, 7])).a;
  return [heap.at(-1)!, ...heap.slice(1, -1)];
})();

const presets = [
  { label: "สไลด์หน้า 15", a: SLIDE, i: 0 },
  { label: "Hw02 ข้อ 1: removeMax เรียก maxHeapify(A, 0)", a: HW02, i: 0 },
];

const typing = (t: EventTarget | null) => t instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);

const phaseInfo: Record<string, { label: string; icon: string }> = {
  compare: { label: "จังหวะเทียบ", icon: "⚖" },
  skip: { label: "ไม่ได้เทียบ", icon: "∅" },
  swap: { label: "จังหวะสลับ", icon: "⇄" },
  call: { label: "เรียกซ้ำ", icon: "↳" },
  enter: { label: "เริ่มเรียก", icon: "▶" },
  stop: { label: "หยุด largest == i", icon: "✓" },
  other: { label: "คำนวณ", icon: "•" },
};

export function HeapifyPlayer() {
  const [text, setText] = useState(SLIDE.join(", "));
  const [iText, setIText] = useState("0");
  const [run, setRun] = useState({ a: SLIDE, i: 0 });
  const [error, setError] = useState<{ msg: string; a?: number[]; bad?: number[] } | null>(null);
  const [k, setK] = useState(0);
  const [open, setOpen] = useState(false);

  const steps = useMemo(() => maxHeapify(run.a, run.i), [run]);
  const last = steps.length - 1;
  const step = steps[k];

  const next = useCallback(() => setK((x) => Math.min(x + 1, last)), [last]);
  const prev = useCallback(() => setK((x) => Math.max(x - 1, 0)), []);
  const reset = useCallback(() => setK(0), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (typing(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "Home" || e.key === "r") reset();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, reset]);

  function fail(e: NonNullable<typeof error>) {
    setError(e);
    setOpen(true);
    requestAnimationFrame(() => document.getElementById("heap-input")?.scrollIntoView({ block: "center" }));
  }

  function start(t: string, it: string) {
    const p = parseHeapInput(t, it);
    if (!p.ok) return fail({ msg: p.error });
    const v = findHeapViolation(p.a, p.i, p.a.length);
    if (v) {
      const [x, y] = [p.a[v.node], p.a[v.child]];
      return fail({
        msg: `ยังเริ่มไม่ได้ ใต้ index ${p.i} ยังไม่เป็น heap. index ${v.node} (ค่า ${x}) เล็กกว่าลูก index ${v.child} (ค่า ${y}). maxHeapify ซ่อมได้แค่ตัว i ลูกทั้งสองฝั่งของ i ต้องเป็น max-heap อยู่แล้ว`,
        a: p.a,
        bad: [v.node, v.child],
      });
    }
    setError(null);
    setOpen(false);
    document.getElementById("heap-player")?.scrollIntoView({ block: "start" });
    setRun({ a: p.a, i: p.i });
    setK(0);
  }

  function pick(a: number[], i: number) {
    setText(a.join(", "));
    setIText(String(i));
    start(a.join(","), String(i));
  }

  const compare = isCompareStep(steps, k);
  const kind = compare ? "compare" : (step.line === 5 || step.line === 9) ? "skip" : step.line === 13 ? "swap" : step.line === 14 || (step.line === 0 && step.depth > 0) ? "call" : step.line === 0 ? "enter" : step.line === 11 && step.vars.largest === step.vars.i ? "stop" : "other";
  const phase: Phase = kind === "compare" || kind === "swap" || kind === "stop" ? kind : "other";
  const tags: Tags = {};
  for (const [name, tag] of [["i", "i"], ["l", "l"], ["r", "r"], ["largest", "lg"]] as const) {
    const v = step.vars[name];
    if (typeof v === "number" && v < step.state.n) (tags[v] ??= []).push(tag);
  }
  const code = heapCode.maxHeapify;
  const info = phaseInfo[kind];
  const done = k === last;

  return (
    <section id="heap-player" aria-label="ตัวเล่น maxHeapify" className="mt-6 flex scroll-mt-2 flex-col">

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="order-2 lg:order-1">
          <pre lang="en" aria-label="pseudocode maxHeapify" className="overflow-x-auto rounded-2xl border-[1.5px] border-line bg-card py-3 font-mono text-[13px] leading-7 sm:text-sm">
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
              <span className="font-mono text-sm text-ink-soft">{step.line === 0 ? "หัวฟังก์ชัน" : `บรรทัด ${step.line}`}</span>
            </p>
            <dl className="mb-3 grid grid-cols-3 gap-2 text-center">
              {[["เทียบแล้ว", step.vars.comparisons], ["เรียก maxHeapify", step.vars.calls], ["ชั้นการเรียก (depth)", step.depth]].map(([label, v]) => (
                <div key={label} className="rounded-lg border border-faint px-1 py-1">
                  <dt className="text-[11px] leading-tight text-ink-soft">{label}</dt>
                  <dd className="font-mono text-xl font-bold leading-snug">{v}</dd>
                </div>
              ))}
            </dl>
            <HeapViz a={step.state.a} focus={step.focus.filter((f): f is number => typeof f === "number")} phase={phase} tags={tags} />
          </div>
          <p lang="en" className="mt-3 font-mono text-sm text-ink-soft">
            {(["i", "l", "r", "largest"] as const).filter((n) => n in step.vars).map((n) => `${n}=${step.vars[n]}`).join("  ")}
            {Object.keys(tags).length > 0 && <span className="block text-xs">lg = largest</span>}
          </p>
        </div>
      </div>

      <details id="heap-input" open={open} onToggle={(e) => setOpen(e.currentTarget.open)} className="order-1 mt-6 scroll-mt-4 rounded-2xl lg:order-first lg:mb-0 lg:mt-0 border-[1.5px] border-line bg-card">
        <summary className="flex min-h-12 cursor-pointer items-center px-4 font-semibold">ใส่ array เอง หรือเลือกตัวอย่าง</summary>
      <form onSubmit={(e) => { e.preventDefault(); start(text, iText); }} className="border-t border-faint p-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="min-w-0 flex-1 basis-56 text-sm font-semibold">
            array A (ไม่เกิน {MAX_NODES} ตัว ค่า {MIN_VALUE} ถึง {MAX_VALUE})
            <input value={text} onChange={(e) => setText(e.target.value)} inputMode="text" autoComplete="off" spellCheck={false} aria-invalid={!!error} className="mt-1 block min-h-11 w-full rounded-xl border-[1.5px] border-line bg-paper px-3 font-mono text-base" />
          </label>
          <label className="w-20 text-sm font-semibold">
            i
            <input value={iText} onChange={(e) => setIText(e.target.value)} inputMode="numeric" autoComplete="off" className="mt-1 block min-h-11 w-full rounded-xl border-[1.5px] border-line bg-paper px-3 font-mono text-base" />
          </label>
          <button className="min-h-11 rounded-xl border-[1.5px] border-on-accent bg-accent px-5 font-semibold text-on-accent hover:brightness-105">เริ่ม</button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-ink-soft">ตัวอย่าง</span>
          {presets.map((p) => (
            <button key={p.label} type="button" onClick={() => pick(p.a, p.i)} className="min-h-11 rounded-xl border-[1.5px] border-line px-3 font-medium hover:bg-accent-soft">{p.label}</button>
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

      <div className="sticky bottom-0 order-2 z-20 -mx-5 mt-6 border-t-[1.5px] border-line bg-paper px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        <p aria-live="polite" aria-atomic className="mx-auto mb-2 flex min-h-[4.25rem] max-w-xl items-center rounded-xl bg-card px-3 py-1.5 text-sm leading-snug sm:min-h-[3.25rem] sm:text-base">{step.explain}</p>
        <div className="mx-auto flex max-w-xl items-center gap-2">
          <button onClick={prev} disabled={k === 0} className="min-h-12 flex-1 rounded-xl border-[1.5px] border-line bg-card font-semibold disabled:opacity-40"><span aria-hidden>← </span>ถอยหลัง</button>
          <button onClick={next} disabled={done} className="min-h-12 flex-[1.6] rounded-xl border-[1.5px] border-on-accent bg-accent font-bold text-on-accent hover:brightness-105 disabled:opacity-40">เดินหน้า<span aria-hidden> →</span></button>
          <button onClick={reset} disabled={k === 0} className="min-h-12 flex-1 rounded-xl border-[1.5px] border-line bg-card font-semibold disabled:opacity-40">เริ่มใหม่</button>
        </div>
        <p className="mt-1 text-center text-xs text-ink-soft">step {k + 1} จาก {steps.length}<span className="hidden sm:inline"> · กดลูกศรซ้าย/ขวาได้ Home หรือ r เพื่อเริ่มใหม่</span></p>
      </div>
    </section>
  );
}
