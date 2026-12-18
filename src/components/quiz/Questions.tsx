"use client";

import { useState } from "react";
import { heapCode, maxHeapify } from "@/lib/algorithms/heap";
import { check, checkMove, type DoIt, type ExamCalc, type PredictNext, type Question, type Result, type SpotError } from "@/lib/quiz/heapQuiz";
import { HeapViz } from "@/components/player/HeapViz";
import { progressActions } from "@/components/lesson/useProgress";

type Report = (ok: boolean) => void;

function Verdict({ r }: { r: Result | null }) {
  if (!r) return null;
  return <p role="status" className={`mt-3 rounded-xl border-[1.5px] p-3 ${r.ok ? "border-ok text-ok" : "border-bad text-bad"}`}><b><span aria-hidden>{r.ok ? "✓ " : "✗ "}</span>{r.ok ? "ถูก" : "ยังไม่ใช่"}</b> {r.why}</p>;
}

const btn = "min-h-11 rounded-xl border-[1.5px] border-line px-3 font-medium enabled:hover:bg-accent-soft disabled:opacity-60";

function PredictNextQ({ q, report }: { q: PredictNext; report: Report }) {
  const [r, setR] = useState<Result | null>(null);
  const step = maxHeapify(q.a, q.i)[q.stepIndex];
  return (
    <div>
      <p>ตอนนี้กำลังทำ <b lang="en" className="font-mono">maxHeapify(A, {q.i})</b> อยู่ที่บรรทัด {step.line === 0 ? "หัวฟังก์ชัน" : step.line} บรรทัดถัดไปที่ทำงานคือบรรทัดไหน</p>
      <div className="mt-3 grid gap-4 lg:grid-cols-2">
        <pre lang="en" className="overflow-x-auto rounded-xl border-[1.5px] border-line bg-card py-2 font-mono text-[13px] leading-6">
          {heapCode.maxHeapify.map((line, n) => (
            <div key={n} className={`flex border-l-4 pr-3 ${n === step.line ? "border-accent bg-accent-soft font-bold" : "border-transparent"}`}>
              <span aria-hidden className="w-8 shrink-0 pr-2 text-right text-ink-soft">{n === 0 ? "" : n}</span><code className="whitespace-pre">{line}</code>
            </div>
          ))}
        </pre>
        <div>
          <HeapViz a={step.state.a} n={step.state.n} focus={step.focus.filter((f): f is number => typeof f === "number")} />
          <p lang="en" className="mt-2 font-mono text-sm text-ink-soft">{(["i", "l", "r", "largest"] as const).filter((n) => n in step.vars).map((n) => `${n}=${step.vars[n]}`).join("  ")}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {q.options.map((l) => (
          <button key={l} disabled={!!r} className={btn} onClick={() => { const res = check(q, { line: l }); setR(res); report(res.ok); }}>{l === 0 ? "หัวฟังก์ชัน (เรียกซ้ำ)" : `บรรทัด ${l}`}</button>
        ))}
      </div>
      <Verdict r={r} />
    </div>
  );
}

function SpotErrorQ({ q, report }: { q: SpotError; report: Report }) {
  const [r, setR] = useState<Result | null>(null);
  return (
    <div>
      <p>เริ่มจาก array นี้ แล้วเรียก <b lang="en" className="font-mono">maxHeapify(A, {q.i})</b> ภาพด้านล่างคือผลที่มีคนวาดมา ถูกต้องไหม</p>
      <div className="mt-3 grid gap-4 lg:grid-cols-2">
        <div><p className="mb-1 text-sm font-semibold">ก่อน (i = {q.i})</p><HeapViz a={q.a} focus={[q.i]} /></div>
        <div><p className="mb-1 text-sm font-semibold">ผลที่วาดมา</p><HeapViz a={q.shown} /></div>
      </div>
      <div className="mt-3 flex gap-2">
        {[true, false].map((v) => (
          <button key={String(v)} disabled={!!r} className={btn} onClick={() => { const res = check(q, { correct: v }); setR(res); report(res.ok); }}>{v ? "ถูกต้อง" : "มีจุดผิด"}</button>
        ))}
      </div>
      <Verdict r={r} />
    </div>
  );
}

function DoItQ({ q, report }: { q: DoIt; report: Report }) {
  const [arr, setArr] = useState(q.a);
  const [done, setDone] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [r, setR] = useState<Result | null>(null);
  const [mistake, setMistake] = useState(false);
  const [finished, setFinished] = useState(false);

  const fail = (res: Result) => { setR(res); if (!mistake) { setMistake(true); report(false); } };
  const click = (idx: number) => {
    if (finished) return;
    if (pick === null) return setPick(idx);
    if (pick === idx) return setPick(null);
    const res = checkMove(q, done, { swap: [pick, idx] });
    setPick(null);
    if (!res.ok) return fail(res);
    setR(res);
    setArr((a) => { const b = [...a]; [b[pick], b[idx]] = [b[idx], b[pick]]; return b; });
    setDone((d) => d + 1);
  };
  const stop = () => {
    const res = checkMove(q, done, { stop: true });
    if (!res.ok) return fail(res);
    setR(res); setFinished(true);
    if (!mistake) report(true);
  };
  return (
    <div>
      <p>ทำ <b lang="en" className="font-mono">maxHeapify(A, {q.i})</b> เอง กดสองช่องใน array เพื่อสลับ และกด &quot;หยุด&quot; เมื่อ largest == i</p>
      <div className="mt-3 max-w-md"><HeapViz a={arr} hideArray focus={pick === null ? [q.i] : [pick]} tags={{ [q.i]: ["i"] }} /></div>
      <ol aria-label="เลือกช่องที่จะสลับ" className="mt-3 flex flex-wrap gap-1">
        {arr.map((v, idx) => (
          <li key={idx}><button disabled={finished} onClick={() => click(idx)} aria-pressed={pick === idx} className={`${btn} min-w-11 font-mono ${pick === idx ? "bg-accent text-on-accent" : ""}`}>{v}<span className="block text-[10px] text-ink-soft">{idx}</span></button></li>
        ))}
      </ol>
      <button onClick={stop} disabled={finished} className={`${btn} mt-3`}>หยุด (largest == i)</button>
      <Verdict r={r} />
      {finished && <p className="mt-2 text-sm text-ink-soft">{mistake ? "จบแล้ว ข้อนี้นับว่าพลาดเพราะมีจังหวะที่ผิด" : "ทำถูกทุกจังหวะ"}</p>}
    </div>
  );
}

function ExamCalcQ({ q, report }: { q: ExamCalc; report: Report }) {
  const [text, setText] = useState("");
  const [r, setR] = useState<Result | null>(null);
  const prompt = {
    "build-compare": "เรียก buildMaxHeap(A) นับการเปรียบเทียบ key ทั้งหมดกี่ครั้ง",
    "build-calls": "เรียก buildMaxHeap(A) มีการเรียก maxHeapify ทั้งหมดกี่ครั้ง (นับรวมการเรียกซ้ำ)",
    "removemax-compare": "A เป็น max-heap อยู่แล้ว เรียก removeMax(A) นับการเปรียบเทียบ key ทั้งหมดกี่ครั้ง",
    "build-result": "เรียก buildMaxHeap(A) แล้ว array A เป็นอะไร (พิมพ์ค่าคั่นด้วยคอมมา)",
  }[q.variant];
  const submit = () => {
    const nums = text.split(/[\s,]+/).filter(Boolean).map(Number);
    if (nums.length === 0 || nums.some((x) => !Number.isInteger(x))) return setR({ ok: false, why: "ใส่เป็นจำนวนเต็ม" });
    const res = check(q, q.variant === "build-result" ? { array: nums } : { value: nums[0] });
    setR(res); report(res.ok);
  };
  return (
    <div>
      <p>{prompt}</p>
      <div className="mt-3 max-w-md"><HeapViz a={q.a} /></div>
      <p lang="en" className="mt-2 font-mono text-sm">A = [{q.a.join(", ")}]</p>
      <form onSubmit={(e) => { e.preventDefault(); if (!r) submit(); }} className="mt-3 flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} disabled={!!r} aria-label="คำตอบ" inputMode="numeric" autoComplete="off" className="min-h-11 min-w-0 flex-1 rounded-xl border-[1.5px] border-line bg-paper px-3 font-mono" />
        <button disabled={!!r} className={`${btn} bg-accent text-on-accent`}>ตรวจ</button>
      </form>
      <Verdict r={r} />
    </div>
  );
}

export function QuestionView({ q, onAnswered }: { q: Question; onAnswered?: () => void }) {
  const report: Report = (ok) => { progressActions.record(q.id, q.skill, ok); onAnswered?.(); };
  switch (q.kind) {
    case "predict-next": return <PredictNextQ key={q.id} q={q} report={report} />;
    case "spot-error": return <SpotErrorQ key={q.id} q={q} report={report} />;
    case "do-it": return <DoItQ key={q.id} q={q} report={report} />;
    case "exam-calc": return <ExamCalcQ key={q.id} q={q} report={report} />;
  }
}
