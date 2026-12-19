"use client";

import { useMemo, useState, useRef } from "react";
import { AvlViz } from "@/components/player/AvlViz";
import { progressActions } from "@/components/lesson/useProgress";
import { check, checkPart, type BfOf, type BuildTable, type DoIt, type ExamFill, type ExamMin, type ExamResult, type FindCase, type OrderLines, type Question, type Result, type SpotError } from "@/lib/quiz/avlQuiz";
import { tree } from "@/lib/algorithms/avl";
import { btn, Verdict } from "./Questions";

type Report = (ok: boolean, finished?: boolean) => void;
const inputCls = "min-h-11 w-24 rounded-xl border border-hair bg-paper px-3 font-mono text-base";
const wide = "mx-auto max-w-xl";

function PickOne({ options, label, onPick, disabled }: { options: { v: number; text: string }[]; label: string; onPick: (v: number) => void; disabled: boolean }) {
  return <div role="group" aria-label={label} className="mt-3 flex flex-wrap gap-2">{options.map((o) => <button key={o.v} disabled={disabled} className={`${btn} font-mono`} onClick={() => onPick(o.v)}>{o.text}</button>)}</div>;
}

function BfOfQ({ q, report }: { q: BfOf; report: Report }) {
  const [r, setR] = useState<Result | null>(null);
  const t = useMemo(() => tree(q.spec), [q.spec]);
  const id = (function f(n: typeof t): number | undefined { return !n ? undefined : n.key === q.node ? n.id : f(n.l) ?? f(n.r); })(t)!;
  return (
    <div>
      <p>node <b lang="en" className="font-mono">{q.node}</b> (ลงสีไว้) มี balance factor เท่าไร BF = h_R − h_L และต้นไม้ว่างสูง −1</p>
      <div className={wide}><AvlViz root={t} showBf={false} focus={[id]} /></div>
      <PickOne label="BF" disabled={!!r} options={q.options.map((v) => ({ v, text: v > 0 ? `+${v}` : String(v) }))} onPick={(v) => { const res = check(q, { value: v }); setR(res); report(res.ok); }} />
      <Verdict r={r} />
    </div>
  );
}

function FindCaseQ({ q, report }: { q: FindCase; report: Report }) {
  const [r, setR] = useState<Result | null>(null);
  const t = useMemo(() => tree(q.spec), [q.spec]);
  const w = (function f(n: typeof t): number | undefined { return !n ? undefined : n.key === q.w ? n.id : f(n.l) ?? f(n.r); })(t)!;
  return (
    <div>
      <p>เพิ่ง insert <b lang="en" className="font-mono">{q.w}</b> (w) ลงเป็น leaf แล้วคำนวณ BF ใหม่ รูปนี้ยังไม่ได้หมุน ต้องหมุนแบบไหน</p>
      <div className={wide}><AvlViz root={t} tags={{ [w]: "w" }} focus={[w]} /></div>
      <PickOne label="case" disabled={!!r} options={[{ v: 1, text: "case 1: ขวา-ขวา" }, { v: 2, text: "case 2: ซ้าย-ซ้าย" }, { v: 3, text: "case 3: ขวา-ซ้าย" }, { v: 4, text: "case 4: ซ้าย-ขวา" }]} onPick={(v) => { const res = check(q, { value: v }); setR(res); report(res.ok); }} />
      <Verdict r={r} />
    </div>
  );
}

function SpotErrorQ({ q, report }: { q: SpotError; report: Report }) {
  const [r, setR] = useState<Result | null>(null);
  const a = useMemo(() => tree(q.spec), [q.spec]);
  const b = useMemo(() => tree(q.shown), [q.shown]);
  return (
    <div>
      <p>ภาพซ้ายคือต้นไม้ที่ยังไม่ได้หมุน ภาพขวาคือผลที่มีคนวาดมาหลังทำให้เป็น AVL ถูกต้องไหม</p>
      <div className="mt-3 grid gap-4 lg:grid-cols-2">
        <div><p className="mb-1 text-sm font-semibold">ก่อนหมุน</p><AvlViz root={a} showBf={false} /></div>
        <div><p className="mb-1 text-sm font-semibold">ผลที่วาดมา</p><AvlViz root={b} showBf={false} /></div>
      </div>
      <div className="mt-3 flex gap-2">{[true, false].map((v) => <button key={String(v)} disabled={!!r} className={btn} onClick={() => { const res = check(q, { correct: v }); setR(res); report(res.ok); }}>{v ? "ถูกต้อง" : "มีจุดผิด"}</button>)}</div>
      <Verdict r={r} />
    </div>
  );
}

function OrderQ({ q, report }: { q: OrderLines; report: Report }) {
  const [order, setOrder] = useState<number[]>([]);
  const [r, setR] = useState<Result | null>(null);
  const full = order.length === q.shuffled.length;
  return (
    <div>
      <p>เรียงขั้นตอนของ <b lang="en" className="font-mono">{q.fn}</b> ให้ถูก (listing ของเรา เรียบเรียงจากคำอธิบายในสไลด์) กดตามลำดับ กดซ้ำฝั่งขวาเพื่อเอาออก</p>
      <div className="mt-3 grid gap-4 lg:grid-cols-2">
        <ul lang="en" className="space-y-1">{q.shuffled.map((t, k) => !order.includes(k) && <li key={k}><button disabled={!!r} onClick={() => setOrder([...order, k])} className={`${btn} w-full break-words text-left font-mono text-sm`}>{t.trim()}</button></li>)}</ul>
        <ol lang="en" className="min-h-24 space-y-1 rounded-xl border border-dashed border-hair p-2">{order.map((k, x) => <li key={k} className="flex items-center gap-2"><span className="w-5 text-right font-mono text-xs text-ink-soft">{x + 1}</span><button disabled={!!r} onClick={() => setOrder(order.filter((v) => v !== k))} className={`${btn} min-w-0 flex-1 break-words text-left font-mono text-sm`}>{q.shuffled[k].trim()}</button></li>)}</ol>
      </div>
      <button disabled={!!r || !full} onClick={() => { const res = check(q, { lines: order.map((k) => q.shuffled[k]) }); setR(res); report(res.ok); }} className={`${btn} mt-3 bg-green text-on-shape`}>ตรวจ</button>
      <Verdict r={r} />
    </div>
  );
}

const PART_TEXT = { succ: "กดตัวที่มาแทนตามกฎ inorder successor", z: "กด z (node แรกที่ไม่สมดุลเมื่อไล่ขึ้น)", case: "เลือก case ของการหมุน", root: "กด node ที่จะขึ้นเป็นรากของ subtree หลังหมุน" } as const;
function DoItQ({ q, report }: { q: DoIt; report: Report }) {
  const [i, setI] = useState(0);
  const [r, setR] = useState<Result | null>(null);
  const [mistake, setMistake] = useState(false);
  const orig = useMemo(() => tree(q.spec), [q.spec]);
  const shown = useMemo(() => tree(q.shown), [q.shown]);
  const finished = i >= q.parts.length;
  const part = q.parts[i];
  const answer = (v: number) => {
    const res = checkPart(q, i, { value: v });
    setR(res);
    if (!res.ok) { if (!mistake) { setMistake(true); report(false, false); } return; }
    if (i + 1 >= q.parts.length) report(!mistake);
    setI(i + 1);
  };
  const keyOfId = (t: typeof orig, id: number) => (function f(n: typeof t): number | undefined { return !n ? undefined : n.id === id ? n.key : f(n.l) ?? f(n.r); })(t)!;
  const view = part === "succ" ? orig : shown;
  return (
    <div>
      <p>ทำ <b lang="en" className="font-mono">{q.op}({q.k})</b> เอง {q.op === "remove" ? "(ลบแล้วต้นไม้ในรูปคือหลังตัด node ออก ยังไม่ได้ตรวจ BF) " : "(รูปคือหลังวาง leaf ใหม่ ยังไม่ได้หมุน) "}ตอบทีละจังหวะ รูปไม่แสดง BF ต้องนับความสูงเอง</p>
      <div className={wide}>{finished ? <AvlViz root={shown} showBf={false} /> : <AvlViz root={view} showBf={false} pick={part === "case" ? undefined : (id) => answer(keyOfId(view, id))} />}</div>
      {!finished && <p className="mt-2 font-semibold">จังหวะที่ {i + 1} จาก {q.parts.length}: {PART_TEXT[part]}</p>}
      {!finished && part === "case" && <PickOne label="case" disabled={false} options={[1, 2, 3, 4].map((v) => ({ v, text: `case ${v}` }))} onPick={answer} />}
      <Verdict r={r} />
      {finished && <p className="mt-2 text-sm text-ink-soft">{mistake ? "จบแล้ว ข้อนี้นับว่าพลาดเพราะมีจังหวะที่ผิด" : "ทำถูกทุกจังหวะ"} (ถ้าหมุนหลายรอบ ข้อนี้ถามเฉพาะรอบแรก)</p>}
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
      <p>insert key ตามลำดับลงต้นไม้ว่าง (AVL) กรอก key ที่เป็น root และความสูงของต้นไม้ หลัง insert แต่ละตัว (ต้นไม้ node เดียวสูง 0)</p>
      <div className="mt-3 overflow-x-auto"><table className="min-w-[20rem] border-collapse"><thead><tr className="border-b border-hair text-left"><th className="pr-4">insert</th><th className="pr-4">root</th><th>สูง</th></tr></thead>
        <tbody>{q.keys.map((k, i) => <tr key={i} className="border-b border-hair"><td className="py-1 pr-4 font-mono font-bold">{k}</td>{[0, 1].map((j) => <td key={j} className="py-1 pr-4"><input aria-label={`${j ? "ความสูง" : "root"} หลัง insert ${k}`} disabled={!!r} value={cells[i][j]} onChange={(e) => set(i, j, e.target.value)} inputMode="numeric" className={inputCls} /></td>)}</tr>)}</tbody></table></div>
      <button disabled={!!r || !ready} onClick={() => { const res = check(q, { rows: cells.map((row) => row.map(Number)) }); setR(res); report(res.ok); }} className={`${btn} mt-3 bg-green text-on-shape`}>ตรวจ</button>
      <Verdict r={r} />
    </div>
  );
}

function ExamResultQ({ q, report }: { q: ExamResult; report: Report }) {
  const [text, setText] = useState("");
  const [r, setR] = useState<Result | null>(null);
  const t = useMemo(() => tree(q.spec), [q.spec]);
  const nums = text.split(/[\s,]+/).filter(Boolean).map(Number);
  const valid = q.variant === "rotations" ? nums.length === 1 && Number.isInteger(nums[0]) : nums.length > 0 && nums.every(Number.isInteger);
  return (
    <div>
      <p className="text-sm text-ink-soft">{q.source}</p>
      <p className="mt-1">กำหนด AVL tree ตามรูป ทำ <b lang="en" className="font-mono">{q.op}({q.k})</b> {q.variant === "rotations" ? "ต้องหมุนกี่ครั้งตลอดทาง (single หรือ double นับเป็น 1 ครั้ง)" : "แล้วตอบ preorder (root, ซ้าย, ขวา) ของต้นไม้ที่ได้ คั่นด้วยจุลภาค"}{q.op === "remove" ? " ใช้ inorder successor เมื่อ node มีสองลูก" : ""}</p>
      <div className={wide}><AvlViz root={t} /></div>
      <div className="mt-3 flex flex-wrap items-end gap-2">
        <label className="min-w-0 flex-1 basis-56 text-sm font-semibold">คำตอบ<input value={text} onChange={(e) => setText(e.target.value)} disabled={!!r} autoComplete="off" className="field mt-1 block min-h-11 w-full px-3 font-mono text-base" /></label>
        <button disabled={!!r || !valid} onClick={() => { const res = check(q, q.variant === "rotations" ? { value: nums[0] } : { array: nums }); setR(res); report(res.ok); }} className={`${btn} bg-green text-on-shape`}>ตรวจ</button>
      </div>
      <Verdict r={r} />
    </div>
  );
}

function FillQ({ q, report }: { q: ExamFill; report: Report }) {
  const [r, setR] = useState<Result | null>(null);
  const t = useMemo(() => tree(q.spec), [q.spec]);
  const names: Record<number, string> = {};
  (function f(n: typeof t) { if (n) { names[n.id] = q.names[n.key]; f(n.l); f(n.r); } })(t);
  const target = (function f(n: typeof t): number | undefined { return !n ? undefined : n.key === q.target ? n.id : f(n.l) ?? f(n.r); })(t)!;
  return (
    <div>
      <p className="text-sm text-ink-soft">แนวกลางภาค 2/2565 ข้อ 3ก</p>
      <p className="mt-1">ต้นไม้นี้เป็น AVL tree ที่เก็บ key {q.values.join(", ")} (ไม่เรียงตามตำแหน่ง) node <b>{q.names[q.target]}</b> เก็บ key อะไร</p>
      <div className={wide}><AvlViz root={t} names={names} focus={[target]} showBf={false} /></div>
      <PickOne label="key" disabled={!!r} options={q.values.map((v) => ({ v, text: String(v) }))} onPick={(v) => { const res = check(q, { value: v }); setR(res); report(res.ok); }} />
      <Verdict r={r} />
    </div>
  );
}

function MinQ({ q, report }: { q: ExamMin; report: Report }) {
  const [text, setText] = useState("");
  const [r, setR] = useState<Result | null>(null);
  const ask = {
    "n-of-h": `AVL tree ที่มี height = ${q.h} ต้องมี node อย่างน้อยกี่ตัว`,
    "leaves-of-h": `AVL tree ที่มี height = ${q.h} ต้องมี leaf อย่างน้อยกี่ตัว`,
    "max-h": `AVL tree ที่มี ${q.n} node สูงได้มากที่สุดเท่าไร`,
    "short-sub": `AVL tree สูง ${q.h} ที่มี ${q.n} node ซึ่งเป็นจำนวนน้อยที่สุดที่เป็นไปได้ subtree ของ root ที่เตี้ยกว่ามีกี่ node`,
  }[q.variant];
  return (
    <div>
      <p className="text-sm text-ink-soft">{q.source}</p>
      <p className="mt-1">{ask}</p>
      <div className="mt-3 flex flex-wrap items-end gap-2">
        <label className="text-sm font-semibold">คำตอบ<input value={text} onChange={(e) => setText(e.target.value)} disabled={!!r} inputMode="numeric" className={`${inputCls} mt-1 block`} /></label>
        <button disabled={!!r || text.trim() === "" || !Number.isInteger(+text)} onClick={() => { const res = check(q, { value: +text }); setR(res); report(res.ok); }} className={`${btn} bg-green text-on-shape`}>ตรวจ</button>
      </div>
      <Verdict r={r} />
    </div>
  );
}

/** onResult ได้ ok = ไม่เคยตอบผิดในข้อนี้ ส่งทันทีที่พลาดครั้งแรก ด่านจะได้ขึ้นปุ่มไปต่อ */
export function AvlQuestionView({ q, onAnswered, onResult }: { q: Question; onAnswered?: () => void; onResult?: (ok: boolean) => void }) {
  const failed = useRef(false);
  const report: Report = (ok, finished = true) => {
    progressActions.record(q.id, q.skill, ok);
    if (!ok) failed.current = true;
    if (finished) onAnswered?.();
    if (finished || !ok) onResult?.(!failed.current);
  };
  switch (q.kind) {
    case "bf-of": return <BfOfQ key={q.id} q={q} report={report} />;
    case "find-case": return <FindCaseQ key={q.id} q={q} report={report} />;
    case "spot-error": return <SpotErrorQ key={q.id} q={q} report={report} />;
    case "order-lines": return <OrderQ key={q.id} q={q} report={report} />;
    case "do-it": return <DoItQ key={q.id} q={q} report={report} />;
    case "build-table": return <TableQ key={q.id} q={q} report={report} />;
    case "exam-result": return <ExamResultQ key={q.id} q={q} report={report} />;
    case "exam-fill": return <FillQ key={q.id} q={q} report={report} />;
    case "exam-min": return <MinQ key={q.id} q={q} report={report} />;
  }
}
