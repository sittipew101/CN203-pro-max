"use client";

import { useRef, useState } from "react";
import { heapCode, maxHeapify } from "@/lib/algorithms/heap";
import { check, checkMove, type BuildTable, type DoIt, type ExamCalc, type ExamLeaf, type MatchBigO, type MissingLine, type OrderLines, type PredictNext, type Question, type Result, type ReverseInsert, type SpotError } from "@/lib/quiz/heapQuiz";
import { HeapViz } from "@/components/player/HeapViz";
import { progressActions } from "@/components/lesson/useProgress";

/** finished = false: บันทึกว่าพลาดแต่ข้อยังไม่จบ ปุ่ม "ข้อต่อไป" ยังไม่ขึ้น */
type Report = (ok: boolean, finished?: boolean) => void;

export function Verdict({ r }: { r: Result | null }) {
  if (!r) return null;
  return <p role="status" className={`mt-3 rounded-xl border p-3 ${r.ok ? "border-ok text-ok" : "border-bad text-bad"}`}><b><span aria-hidden>{r.ok ? "✓ " : "✗ "}</span>{r.ok ? "ถูก" : "ยังไม่ใช่"}</b> {r.why}</p>;
}

export const btn = "min-h-11 rounded-xl border border-hair px-3 font-medium enabled:hover:bg-green-soft disabled:opacity-60";

function PredictNextQ({ q, report }: { q: PredictNext; report: Report }) {
  const [r, setR] = useState<Result | null>(null);
  const step = maxHeapify(q.a, q.i)[q.stepIndex];
  return (
    <div>
      <p>ตอนนี้กำลังทำ <b lang="en" className="font-mono">maxHeapify(A, {q.i})</b> อยู่ที่บรรทัด {step.line === 0 ? "หัวฟังก์ชัน" : step.line} บรรทัดถัดไปที่ทำงานคือบรรทัดไหน</p>
      <div className="mt-3 grid gap-4 lg:grid-cols-2">
        <pre lang="en" className="overflow-x-auto rounded-xl border border-hair bg-card py-2 font-mono text-[13px] leading-6">
          {heapCode.maxHeapify.map((line, n) => (
            <div key={n} className={`flex border-l-4 pr-3 ${n === step.line ? "border-green bg-green-soft font-bold" : "border-transparent"}`}>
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

  const fail = (res: Result) => { setR(res); if (!mistake) { setMistake(true); report(false, false); } };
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
    report(!mistake); // ถ้าเคยพลาด id นี้ถูกบันทึกไปแล้ว ครั้งนี้แค่บอกว่าข้อจบ
  };
  return (
    <div>
      <p>ทำ <b lang="en" className="font-mono">maxHeapify(A, {q.i})</b> เอง กดสองช่องใน array เพื่อสลับ และกด &quot;หยุด&quot; เมื่อ largest == i</p>
      <div className="mt-3 max-w-md"><HeapViz a={arr} hideArray focus={pick === null ? [q.i] : [pick]} tags={{ [q.i]: ["i"] }} /></div>
      <ol aria-label="เลือกช่องที่จะสลับ" className="mt-3 flex flex-wrap gap-1">
        {arr.map((v, idx) => (
          <li key={idx}><button disabled={finished} onClick={() => click(idx)} aria-pressed={pick === idx} className={`${btn} min-w-11 font-mono ${pick === idx ? "bg-green text-on-shape" : ""}`}>{v}<span className="block text-[10px] text-ink-soft">{idx}</span></button></li>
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
        <input value={text} onChange={(e) => setText(e.target.value)} disabled={!!r} aria-label="คำตอบ" inputMode="numeric" autoComplete="off" className="field min-h-11 min-w-0 flex-1 px-3 font-mono" />
        <button disabled={!!r} className={`${btn} bg-green text-on-shape`}>ตรวจ</button>
      </form>
      <Verdict r={r} />
    </div>
  );
}

const parseNums = (t: string) => t.split(/[\s,]+/).filter(Boolean).map(Number);

// เชื่อมเส้น: กดซ้ายแล้วกดขวา แถวสูงเท่ากันทุกแถว จึงวาดเส้นจาก index ได้โดยไม่ต้องวัดตำแหน่ง
const ROW_H = 56;
const GAP = 8;
function MatchQ({ q, report }: { q: MatchBigO; report: Report }) {
  const [pairs, setPairs] = useState<(number | undefined)[]>(q.left.map(() => undefined));
  const [pick, setPick] = useState<number | null>(null);
  const [r, setR] = useState<Result | null>(null);
  const y = (k: number) => k * (ROW_H + GAP) + ROW_H / 2;
  const rows = Math.max(q.left.length, q.right.length);
  const H = rows * (ROW_H + GAP) - GAP;
  const cell = (on: boolean) => `${btn} h-14 w-full text-left text-sm leading-tight ${on ? "bg-green text-on-shape" : ""}`;
  return (
    <div>
      <p>เชื่อมแต่ละ operation กับเวลาที่ใช้ในกรณีแย่สุด กดฝั่งซ้ายแล้วกดฝั่งขวา</p>
      <div className="mt-3 grid grid-cols-[minmax(0,1fr)_2.5rem_minmax(0,7rem)] sm:grid-cols-[minmax(0,1fr)_5rem_minmax(0,9rem)]">
        <ol className="flex flex-col gap-2">{q.left.map((t, k) => <li key={t}><button disabled={!!r} aria-pressed={pick === k} onClick={() => setPick(pick === k ? null : k)} className={cell(pick === k)}>{t}</button></li>)}</ol>
        <svg aria-hidden viewBox={`0 0 40 ${H}`} preserveAspectRatio="none" className="w-full" style={{ height: H }}>
          {pairs.map((to, k) => to !== undefined && <line key={k} x1={0} y1={y(k)} x2={40} y2={y(to)} strokeWidth={2.5} vectorEffect="non-scaling-stroke" className={r && to !== q.answer[k] ? "stroke-bad" : "stroke-ink"} strokeDasharray={r && to !== q.answer[k] ? "5 4" : undefined} />)}
        </svg>
        <ol lang="en" className="flex flex-col gap-2">{q.right.map((t, k) => (
          <li key={t}><button disabled={!!r || pick === null} onClick={() => { setPairs((p) => p.map((v, x) => (x === pick ? k : v))); setPick(null); }} className={`${cell(false)} text-center font-mono`}>{t}</button></li>
        ))}</ol>
      </div>
      <p className="mt-2 text-sm text-ink-soft">{pick === null ? "เลือก operation ทางซ้ายก่อน" : `เลือกเวลาให้ "${q.left[pick]}"`}</p>
      <button disabled={!!r || pairs.some((v) => v === undefined)} onClick={() => { const res = check(q, { pairs: pairs as number[] }); setR(res); report(res.ok); }} className={`${btn} mt-2 bg-green text-on-shape`}>ตรวจ</button>
      <Verdict r={r} />
    </div>
  );
}

function OrderQ({ q, report }: { q: OrderLines; report: Report }) {
  const [order, setOrder] = useState<number[]>([]); // index ใน q.shuffled ตามลำดับที่กด
  const [r, setR] = useState<Result | null>(null);
  const full = order.length === q.shuffled.length;
  return (
    <div>
      <p>เรียงบรรทัดของ <b lang="en" className="font-mono">{q.fn}</b> ให้ตรงสไลด์ กดบรรทัดตามลำดับ กดซ้ำในฝั่งที่เรียงแล้วเพื่อเอาออก</p>
      <div className="mt-3 grid gap-4 lg:grid-cols-2">
        <div>
          <p className="mb-1 text-sm font-semibold">บรรทัดที่ยังไม่ได้เรียง</p>
          <ul lang="en" className="space-y-1">{q.shuffled.map((t, k) => !order.includes(k) && (
            <li key={k}><button disabled={!!r} onClick={() => setOrder([...order, k])} className={`${btn} w-full break-all text-left font-mono text-sm`}>{t.trim()}</button></li>
          ))}</ul>
        </div>
        <div>
          <p className="mb-1 text-sm font-semibold">Algorithm {q.fn}</p>
          <ol lang="en" className="min-h-24 space-y-1 rounded-xl border border-dashed border-hair p-2">{order.map((k, x) => (
            <li key={k} className="flex items-center gap-2"><span className="w-5 text-right font-mono text-xs text-ink-soft">{x + 1}</span><button disabled={!!r} onClick={() => setOrder(order.filter((v) => v !== k))} className={`${btn} min-w-0 flex-1 break-all text-left font-mono text-sm`}>{q.shuffled[k].trim()}</button></li>
          ))}</ol>
        </div>
      </div>
      <button disabled={!!r || !full} onClick={() => { const res = check(q, { lines: order.map((k) => q.shuffled[k]) }); setR(res); report(res.ok); }} className={`${btn} mt-3 bg-green text-on-shape`}>ตรวจ</button>
      <Verdict r={r} />
    </div>
  );
}

function MissingQ({ q, report }: { q: MissingLine; report: Report }) {
  const [r, setR] = useState<Result | null>(null);
  return (
    <div>
      <p>บรรทัด {q.line} ของ <b lang="en" className="font-mono">{q.fn}</b> หายไป ต้องเป็นบรรทัดไหน</p>
      <pre lang="en" className="mt-3 overflow-x-auto rounded-xl border border-hair bg-card py-2 font-mono text-[13px] leading-6">
        {heapCode[q.fn].map((line, n) => (
          <div key={n} className={`flex border-l-4 pr-3 ${n === q.line ? "border-green bg-green-soft" : "border-transparent"}`}>
            <span aria-hidden className="w-8 shrink-0 pr-2 text-right text-ink-soft">{n === 0 ? "" : n}</span><code className="whitespace-pre">{n === q.line ? "    ???" : line}</code>
          </div>
        ))}
      </pre>
      <div className="mt-3 flex flex-col gap-2">
        {q.options.map((o) => <button key={o} disabled={!!r} onClick={() => { const res = check(q, { text: o }); setR(res); report(res.ok); }} lang="en" className={`${btn} whitespace-pre-wrap text-left font-mono text-sm`}>{o.trim()}</button>)}
      </div>
      <Verdict r={r} />
    </div>
  );
}

function TableQ({ q, report }: { q: BuildTable; report: Report }) {
  const [rows, setRows] = useState(q.rows.map(() => ""));
  const [r, setR] = useState<Result | null>(null);
  return (
    <div>
      <p>เรียก <b lang="en" className="font-mono">buildMaxHeap(A)</b> เติม A หลังเรียก maxHeapify(A, i) แต่ละรอบ (พิมพ์ค่าคั่นด้วยคอมมา)</p>
      <div className="mt-3 max-w-md"><HeapViz a={q.a} /></div>
      <form onSubmit={(e) => { e.preventDefault(); if (r) return; const res = check(q, { rows: rows.map(parseNums) }); setR(res); report(res.ok); }}>
        <table className="mt-3 w-full border-collapse text-sm" lang="en">
          <thead><tr className="border-b border-hair text-left"><th className="w-24 py-2 pr-3 font-mono">i</th><th>A หลัง maxHeapify(A, i)</th></tr></thead>
          <tbody>
            <tr className="border-b border-hair"><td className="py-2 pr-3 text-ink-soft">เริ่ม</td><td className="font-mono">{q.a.join(", ")}</td></tr>
            {q.rows.map((row, k) => (
              <tr key={row.i} className="border-b border-hair">
                <td className="py-2 pr-3 font-mono">{row.i}</td>
                <td><input value={rows[k]} disabled={!!r} onChange={(e) => setRows(rows.map((v, x) => (x === k ? e.target.value : v)))} aria-label={`A หลัง maxHeapify(A, ${row.i})`} autoComplete="off" inputMode="numeric" className="min-h-11 w-full rounded-lg border border-hair bg-paper px-2 font-mono" /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <button disabled={!!r} className={`${btn} mt-3 bg-green text-on-shape`}>ตรวจ</button>
      </form>
      <Verdict r={r} />
    </div>
  );
}

function ReverseQ({ q, report }: { q: ReverseInsert; report: Report }) {
  const [sel, setSel] = useState<number[]>([]);
  const [r, setR] = useState<Result | null>(null);
  return (
    <div>
      <p>H ข้างล่างเป็นผลหลัง <b lang="en" className="font-mono">insert(H, x)</b> ครั้งล่าสุด ก่อนหน้านั้น H เป็น max-heap อยู่แล้ว ค่าไหนเป็น x ได้บ้าง (เลือกได้หลายตัว)</p>
      <div className="mt-3 max-w-md"><HeapViz a={q.heap} hideArray /></div>
      <ul lang="en" className="mt-3 flex flex-wrap gap-1">{q.heap.map((v, i) => (
        <li key={i}><button disabled={!!r} aria-pressed={sel.includes(v)} onClick={() => setSel(sel.includes(v) ? sel.filter((x) => x !== v) : [...sel, v])} className={`${btn} min-w-11 font-mono ${sel.includes(v) ? "bg-green text-on-shape" : ""}`}>{v}<span className="block text-[10px]">{i}</span></button></li>
      ))}</ul>
      <button disabled={!!r || sel.length === 0} onClick={() => { const res = check(q, { set: sel }); setR(res); report(res.ok); }} className={`${btn} mt-3 bg-green text-on-shape`}>ตรวจ</button>
      <Verdict r={r} />
    </div>
  );
}

function LeafQ({ q, report }: { q: ExamLeaf; report: Report }) {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [r, setR] = useState<Result | null>(null);
  const input = (v: string, set: (s: string) => void, label: string) => <input value={v} onChange={(e) => set(e.target.value)} disabled={!!r} aria-label={label} inputMode="numeric" autoComplete="off" className="field min-h-11 w-28 px-3 font-mono" />;
  return (
    <div>
      <p>max-heap H มี {q.n.toLocaleString("en-US")} ตัว (H[0] ถึง H[{q.n - 1}]) ค่าไม่ซ้ำกันเลย {q.variant === "range" ? "ค่าน้อยสุดอยู่ที่ index ไหนได้บ้าง" : "ถ้าต้องการหาว่าค่าน้อยสุดอยู่ index ไหน ต้องเปรียบเทียบอย่างน้อยกี่ครั้ง"}</p>
      <p className="mt-1 text-sm text-ink-soft">แนวเดียวกับกลางภาค 2/2565 ข้อ 1</p>
      <form onSubmit={(e) => { e.preventDefault(); if (r) return; const res = check(q, { values: q.variant === "range" ? [Number(a), Number(b)] : [Number(a)] }); setR(res); report(res.ok); }} className="mt-3 flex flex-wrap items-center gap-2">
        {q.variant === "range" ? <>ตั้งแต่ index {input(a, setA, "index แรก")} ถึง {input(b, setB, "index สุดท้าย")}</> : <>{input(a, setA, "จำนวนครั้ง")} ครั้ง</>}
        <button disabled={!!r} className={`${btn} bg-green text-on-shape`}>ตรวจ</button>
      </form>
      <Verdict r={r} />
    </div>
  );
}

/** onResult ได้ ok = ไม่เคยตอบผิดเลยในข้อนี้ (ข้อที่ทำหลายขั้นอย่าง do-it พลาดขั้นเดียวก็นับว่าพลาด) */
export function QuestionView({ q, onAnswered, onResult }: { q: Question; onAnswered?: () => void; onResult?: (ok: boolean) => void }) {
  const failed = useRef(false);
  const report: Report = (ok, finished = true) => {
    progressActions.record(q.id, q.skill, ok);
    if (!ok) failed.current = true;
    if (finished) onAnswered?.();
    // พลาดแล้วบอกด่านทันที ข้อหลายขั้นอย่าง do-it จะได้ขึ้นปุ่มไปด่านต่อไปโดยไม่ต้องทำให้จบก่อน
    if (finished || !ok) onResult?.(!failed.current);
  };
  switch (q.kind) {
    case "predict-next": return <PredictNextQ key={q.id} q={q} report={report} />;
    case "spot-error": return <SpotErrorQ key={q.id} q={q} report={report} />;
    case "do-it": return <DoItQ key={q.id} q={q} report={report} />;
    case "exam-calc": return <ExamCalcQ key={q.id} q={q} report={report} />;
    case "match-bigo": return <MatchQ key={q.id} q={q} report={report} />;
    case "order-lines": return <OrderQ key={q.id} q={q} report={report} />;
    case "missing-line": return <MissingQ key={q.id} q={q} report={report} />;
    case "build-table": return <TableQ key={q.id} q={q} report={report} />;
    case "reverse-insert": return <ReverseQ key={q.id} q={q} report={report} />;
    case "exam-leaf": return <LeafQ key={q.id} q={q} report={report} />;
  }
}
