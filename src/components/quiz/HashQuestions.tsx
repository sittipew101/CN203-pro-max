"use client";

import { useState, useRef } from "react";
import { progressActions } from "@/components/lesson/useProgress";
import { HashOpenViz } from "@/components/player/HashViz";
import { check, checkPart, METHOD_LABEL, type BuildTable, type Choice, type DoIt, type ExamNum, type OrderLines, type Question, type Result, type Shown } from "@/lib/quiz/hashQuiz";
import { btn, Verdict } from "./Questions";

type Report = (ok: boolean, finished?: boolean) => void;
const inputCls = "min-h-11 w-24 rounded-xl border border-hair bg-paper px-3 font-mono text-base";

function Tables({ tables }: { tables: Shown[] }) {
  if (!tables.length) return null;
  return (
    <div className="mt-3 grid gap-3">
      {tables.map((t) => (
        <div key={t.label}>
          <p className="mb-1 text-sm font-semibold">{t.label}</p>
          <HashOpenViz table={t.table} hi={t.hi} />
        </div>
      ))}
    </div>
  );
}

function Options({ options, onPick, disabled, mono }: { options: string[]; onPick: (i: number) => void; disabled: boolean; mono?: boolean }) {
  return <div role="group" className="mt-3 flex flex-wrap gap-2">{options.map((o, i) => <button key={i} disabled={disabled} className={`${btn} ${mono ? "font-mono" : ""}`} onClick={() => onPick(i)}>{o}</button>)}</div>;
}

function ChoiceQ({ q, report }: { q: Choice; report: Report }) {
  const [r, setR] = useState<Result | null>(null);
  return (
    <div>
      {q.source && <p className="text-sm text-ink-soft">{q.source}</p>}
      <p>{q.prompt}</p>
      <Tables tables={q.tables} />
      <Options options={q.options} disabled={!!r} mono onPick={(v) => { const res = check(q, { value: v }); setR(res); report(res.ok); }} />
      <Verdict r={r} />
    </div>
  );
}

function DoItQ({ q, report }: { q: DoIt; report: Report }) {
  const [i, setI] = useState(0);
  const [r, setR] = useState<Result | null>(null);
  const [mistake, setMistake] = useState(false);
  const finished = i >= q.parts.length;
  const answer = (v: number) => {
    const res = checkPart(q, i, v);
    setR(res);
    if (!res.ok) { if (!mistake) { setMistake(true); report(false, false); } return; }
    if (i + 1 >= q.parts.length) report(!mistake);
    setI(i + 1);
  };
  return (
    <div>
      <p>{q.prompt}</p>
      <Tables tables={q.tables} />
      {!finished && <p className="mt-2 font-semibold">ข้อย่อย {i + 1} จาก {q.parts.length}: {q.parts[i].prompt}</p>}
      {!finished && <Options options={q.parts[i].options} disabled={false} mono onPick={answer} />}
      <Verdict r={r} />
      {finished && <p className="mt-2 text-sm text-ink-soft">{mistake ? "จบแล้ว ข้อนี้นับว่าพลาดเพราะมีข้อย่อยที่ผิด" : "ถูกทุกข้อย่อย"}</p>}
    </div>
  );
}

function OrderQ({ q, report }: { q: OrderLines; report: Report }) {
  const [order, setOrder] = useState<number[]>([]);
  const [r, setR] = useState<Result | null>(null);
  const full = order.length === q.shuffled.length;
  return (
    <div>
      <p>เรียงบรรทัดของ <b lang="en" className="font-mono">{q.fn}</b> ให้ถูก (คัดจาก pseudocode ในสไลด์หน้า 19-20) กดตามลำดับ กดซ้ำฝั่งขวาเพื่อเอาออก</p>
      <div className="mt-3 grid gap-4 lg:grid-cols-2">
        <ul lang="en" className="space-y-1">{q.shuffled.map((t, k) => !order.includes(k) && <li key={k}><button disabled={!!r} onClick={() => setOrder([...order, k])} className={`${btn} w-full break-words text-left font-mono text-sm`}>{t.trim()}</button></li>)}</ul>
        <ol lang="en" className="min-h-24 space-y-1 rounded-xl border border-dashed border-hair p-2">{order.map((k, x) => <li key={k} className="flex items-center gap-2"><span className="w-5 text-right font-mono text-xs text-ink-soft">{x + 1}</span><button disabled={!!r} onClick={() => setOrder(order.filter((y) => y !== k))} className={`${btn} min-w-0 flex-1 break-words text-left font-mono text-sm`}>{q.shuffled[k].trim()}</button></li>)}</ol>
      </div>
      <button disabled={!!r || !full} onClick={() => { const res = check(q, { lines: order.map((k) => q.shuffled[k]) }); setR(res); report(res.ok); }} className={`${btn} mt-3 bg-green text-on-shape`}>ตรวจ</button>
      <Verdict r={r} />
    </div>
  );
}

function TableQ({ q, report }: { q: BuildTable; report: Report }) {
  const [cells, setCells] = useState<string[][]>(() => q.keys.map(() => ["", ""]));
  const [r, setR] = useState<Result | null>(null);
  const set = (i: number, j: number, v: string) => setCells((c) => c.map((row, x) => (x === i ? row.map((y, z) => (z === j ? v : y)) : row)));
  const ready = cells.every((row) => row.every((v) => v.trim() !== "" && Number.isInteger(+v)));
  return (
    <div>
      <p>{METHOD_LABEL[q.method]}, N = {q.N}, h(k) = k mod {q.N}{q.method === "double" ? `, h2(k) = ${q.c} − (k mod ${q.c})` : ""} insert key ตามลำดับลงตารางว่าง กรอกช่องที่ key ไปอยู่และ probe length ของแต่ละ key (นับครั้งแรกและช่องว่างที่เจอ)</p>
      <div className="mt-3 overflow-x-auto"><table className="min-w-[20rem] border-collapse"><thead><tr className="border-b border-hair text-left"><th className="pr-4">insert</th><th className="pr-4">ช่อง</th><th>probe length</th></tr></thead>
        <tbody>{q.keys.map((k, i) => <tr key={i} className="border-b border-hair"><td className="py-1 pr-4 font-mono font-bold">{k}</td>{[0, 1].map((j) => <td key={j} className="py-1 pr-4"><input aria-label={`${j ? "probe length" : "ช่อง"} ของ ${k}`} disabled={!!r} inputMode="numeric" value={cells[i][j]} onChange={(e) => set(i, j, e.target.value)} className={inputCls} /></td>)}</tr>)}</tbody></table></div>
      <button disabled={!!r || !ready} onClick={() => { const res = check(q, { rows: cells.map((row) => row.map(Number)) }); setR(res); report(res.ok); }} className={`${btn} mt-3 bg-green text-on-shape`}>ตรวจ</button>
      <Verdict r={r} />
    </div>
  );
}

function NumQ({ q, report }: { q: ExamNum; report: Report }) {
  const [text, setText] = useState("");
  const [r, setR] = useState<Result | null>(null);
  return (
    <div>
      <p className="text-sm text-ink-soft">{q.source}</p>
      <p className="mt-1">{q.prompt}</p>
      <Tables tables={q.tables} />
      
      <div className="mt-3 flex flex-wrap items-end gap-2">
        <label className="text-sm font-semibold">คำตอบ<input value={text} onChange={(e) => setText(e.target.value)} disabled={!!r} inputMode="numeric" className={`${inputCls} mt-1 block`} /></label>
        <button disabled={!!r || text.trim() === "" || !Number.isInteger(+text)} onClick={() => { const res = check(q, { value: +text }); setR(res); report(res.ok); }} className={`${btn} bg-green text-on-shape`}>ตรวจ</button>
      </div>
      <Verdict r={r} />
    </div>
  );
}

/** onResult ได้ ok = ไม่เคยตอบผิดในข้อนี้ ส่งทันทีที่พลาดครั้งแรก ด่านจะได้ขึ้นปุ่มไปต่อ */
export function HashQuestionView({ q, onAnswered, onResult }: { q: Question; onAnswered?: () => void; onResult?: (ok: boolean) => void }) {
  const failed = useRef(false);
  const report: Report = (ok, finished = true) => {
    progressActions.record(q.id, q.skill, ok);
    if (!ok) failed.current = true;
    if (finished) onAnswered?.();
    if (finished || !ok) onResult?.(!failed.current);
  };
  switch (q.kind) {
    case "index": case "next-cell": case "cluster": case "exam-formula": return <ChoiceQ key={q.id} q={q} report={report} />;
    case "do-it": return <DoItQ key={q.id} q={q} report={report} />;
    case "order-lines": return <OrderQ key={q.id} q={q} report={report} />;
    case "build-table": return <TableQ key={q.id} q={q} report={report} />;
    case "exam-sum": case "exam-design": case "exam-gcd": case "exam-cluster": return <NumQ key={q.id} q={q} report={report} />;
  }
}
