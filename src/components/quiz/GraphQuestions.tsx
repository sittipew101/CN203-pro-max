"use client";

import { useState, useRef } from "react";
import { progressActions } from "@/components/lesson/useProgress";
import { circleLayout, GraphViz } from "@/components/player/GraphViz";
import { graphOf } from "@/lib/algorithms/graph";
import { check, checkPart, type Choice, type DoIt, type OrderLines, type Question, type Result, type Shown } from "@/lib/quiz/graphQuiz";
import { btn, Verdict } from "./Questions";

type Report = (ok: boolean, finished?: boolean) => void;

function Pic({ shown }: { shown?: Shown }) {
  if (!shown) return null;
  const g = graphOf(shown.V, shown.edges, shown.directed);
  return (
    <div className="mt-3 grid gap-3 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <GraphViz g={g} pos={circleLayout(g.V)} weighted={shown.weighted && shown.edges.length <= 9} label={`กราฟ ${shown.V.join(" ")}`} />
      <div>
        <p className="text-sm font-semibold">adjacency list (ลำดับตามที่เขียน)</p>
        <pre lang="en" className="mt-1 font-mono text-sm leading-6">{shown.adj.join("\n")}</pre>
      </div>
    </div>
  );
}

function Options({ options, onPick, disabled }: { options: string[]; onPick: (i: number) => void; disabled: boolean }) {
  return <div role="group" className="mt-3 flex flex-wrap gap-2">{options.map((o, i) => <button key={i} disabled={disabled} className={`${btn} text-left font-mono`} onClick={() => onPick(i)}>{o}</button>)}</div>;
}

function ChoiceQ({ q, report }: { q: Choice; report: Report }) {
  const [r, setR] = useState<Result | null>(null);
  return (
    <div>
      {q.source && <p className="text-sm text-ink-soft">{q.source}</p>}
      <p>{q.prompt}</p>
      <Pic shown={q.shown} />
      <Options options={q.options} disabled={!!r} onPick={(v) => { const res = check(q, { value: v }); setR(res); report(res.ok); }} />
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
      {q.source && <p className="text-sm text-ink-soft">{q.source}</p>}
      <p>{q.prompt}</p>
      <Pic shown={q.shown} />
      {!finished && <p className="mt-3 font-semibold">ข้อย่อย {i + 1} จาก {q.parts.length}: {q.parts[i].prompt}</p>}
      {!finished && <Options options={q.parts[i].options} disabled={false} onPick={answer} />}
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
      <p>เรียงบรรทัดของ <b lang="en" className="font-mono">{q.fn}</b> ให้ถูก (ไม่รวมบรรทัดหัวฟังก์ชัน คัดจาก pseudocode ในสไลด์) กดตามลำดับ กดซ้ำฝั่งขวาเพื่อเอาออก ย่อหน้าไม่ต้องจัด</p>
      <div className="mt-3 grid gap-4 lg:grid-cols-2">
        <ul lang="en" className="space-y-1">{q.shuffled.map((t, k) => !order.includes(k) && <li key={k}><button disabled={!!r} onClick={() => setOrder([...order, k])} className={`${btn} w-full break-words text-left font-mono text-sm`}>{t.trim()}</button></li>)}</ul>
        <ol lang="en" className="min-h-24 space-y-1 rounded-xl border border-dashed border-hair p-2">{order.map((k, x) => <li key={k} className="flex items-center gap-2"><span className="w-5 text-right font-mono text-xs text-ink-soft">{x + 1}</span><button disabled={!!r} onClick={() => setOrder(order.filter((y) => y !== k))} className={`${btn} min-w-0 flex-1 break-words text-left font-mono text-sm`}>{q.shuffled[k].trim()}</button></li>)}</ol>
      </div>
      <button disabled={!!r || !full} onClick={() => { const res = check(q, { lines: order.map((k) => q.shuffled[k]) }); setR(res); report(res.ok); }} className={`${btn} mt-3 bg-green text-on-shape`}>ตรวจ</button>
      <Verdict r={r} />
    </div>
  );
}

/** onResult ได้ ok = ไม่เคยตอบผิดในข้อนี้ ส่งทันทีที่พลาดครั้งแรก ด่านจะได้ขึ้นปุ่มไปต่อ */
export function GraphQuestionView({ q, onAnswered, onResult }: { q: Question; onAnswered?: () => void; onResult?: (ok: boolean) => void }) {
  const failed = useRef(false);
  const report: Report = (ok, finished = true) => {
    progressActions.record(q.id, q.skill, ok);
    if (!ok) failed.current = true;
    if (finished) onAnswered?.();
    if (finished || !ok) onResult?.(!failed.current);
  };
  if (q.kind === "order-lines") return <OrderQ key={q.id} q={q} report={report} />;
  if ("parts" in q) return <DoItQ key={q.id} q={q} report={report} />;
  return <ChoiceQ key={q.id} q={q} report={report} />;
}
