"use client";

import { useState } from "react";

// แบบจำลองตรรกะของ PQ ตามรูปสไลด์หน้า 31: input 4 ตัว ผ่าน insert เข้า PQ แล้ว removeMax ออกทางด้าน front
// ในรูปนั้น front คือ (A, "1") จึงถือว่าเลขน้อย = สำคัญกว่า ออกก่อน
type Item = { name: string; p: number };
const INPUT: Item[] = [{ name: "B", p: 3 }, { name: "A", p: 1 }, { name: "C", p: 4 }, { name: "D", p: 2 }];
const byPriority = (q: Item[]) => [...q].sort((x, y) => x.p - y.p);
const show = (it: Item) => `(${it.name}, "${it.p}")`;

const btn = "min-h-11 rounded-xl border-[1.5px] border-line bg-card px-3 font-semibold enabled:hover:bg-accent-soft disabled:opacity-40";

export function PQDemo({ full = false }: { full?: boolean }) {
  const [input, setInput] = useState(INPUT);
  const [pq, setPq] = useState<Item[]>([]);
  const [out, setOut] = useState<Item[]>([]);
  const [msg, setMsg] = useState(full ? "ลองกดแต่ละ operation ดู ตอน PQ ว่างลอง removeMax หรือ max" : "กด insert ทีละตัว แล้ว removeMax ดูว่าตัวไหนออกก่อน");

  const insert = () => {
    const [it, ...rest] = input;
    setInput(rest);
    setPq(byPriority([...pq, it]));
    setMsg(`insert${show(it)} เข้าไปอยู่ตามลำดับ priority ไม่ได้ต่อท้ายตามลำดับที่ใส่`);
  };
  const removeMax = () => {
    if (pq.length === 0) return setMsg("removeMax(): PQ ว่าง เกิด error");
    const [first, ...rest] = pq;
    setPq(rest);
    setOut([...out, first]);
    setMsg(`removeMax() ได้ ${show(first)} ออกมา เพราะ priority "${first.p}" สำคัญสุดในตอนนี้`);
  };
  const max = () => setMsg(pq.length ? `max() คืน ${show(pq[0])} แต่ไม่เอาออก PQ ยังมี ${pq.length} ตัว` : "max(): PQ ว่าง เกิด error");
  const reset = () => { setInput(INPUT); setPq([]); setOut([]); setMsg("เริ่มใหม่แล้ว"); };

  const col = (title: string, items: Item[], note?: React.ReactNode) => (
    <div className="min-w-0 flex-1">
      <p className="text-sm font-semibold">{title}</p>
      <ul lang="en" className="mt-1 min-h-[9.5rem] space-y-1 rounded-xl border-[1.5px] border-line bg-paper p-2 font-mono text-sm">
        {items.map((it, k) => <li key={it.name} className={`rounded-md px-2 py-0.5 ${k === 0 && note ? "bg-accent text-on-accent" : ""}`}>{show(it)}</li>)}
      </ul>
      {note}
    </div>
  );

  return (
    <div className="rounded-2xl border-[1.5px] border-line bg-card p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        {col("Input", input)}
        <span aria-hidden className="self-center text-xl text-ink-soft sm:mt-16"><span className="sm:hidden">↓</span><span className="hidden sm:inline">→</span></span>
        {col("Priority Queue", pq, pq.length > 0 && <p className="mt-1 text-xs text-ink-soft">บนสุด = front (ออกก่อน) ล่างสุด = rear</p>)}
        <span aria-hidden className="self-center text-xl text-ink-soft sm:mt-16"><span className="sm:hidden">↓</span><span className="hidden sm:inline">→</span></span>
        {col("ออกมาแล้ว (ตามลำดับ)", out)}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className={btn} disabled={input.length === 0} onClick={insert}>insert ตัวถัดไป</button>
        <button className={btn} onClick={removeMax}>removeMax()</button>
        {full && <>
          <button className={btn} onClick={max}>max()</button>
          <button className={btn} onClick={() => setMsg(`size() = ${pq.length}`)}>size()</button>
          <button className={btn} onClick={() => setMsg(`isEmpty() = ${pq.length === 0}`)}>isEmpty()</button>
        </>}
        <button className={btn} onClick={reset}>เริ่มใหม่</button>
      </div>
      <p role="status" className="mt-3 rounded-xl bg-paper px-3 py-2 text-base">{msg}</p>
    </div>
  );
}
