"use client";

import { useMemo, useState } from "react";
import { M } from "@/components/Math";
import { TreeViz234 } from "@/components/player/TreeViz234";
import { mwBuild, mwSearch, type MwSpec } from "@/lib/algorithms/multiway";
import { build, finalTree, insertBU, insertTD, is234, shape, type Spec } from "@/lib/algorithms/tree234";

const pill = (on: boolean) => `min-h-11 rounded-xl border-[1.5px] px-3 font-mono font-medium ${on ? "border-on-accent bg-accent text-on-accent" : "border-line hover:bg-accent-soft"}`;

// สไลด์หน้า 10-11: multi-way search tree ที่มีลิงก์ว่าง (ลิงก์ช่อง 0 ของ 52 54 ว่าง ฯลฯ)
const MW: MwSpec = { k: [50, 60, 80], c: { 0: { k: [30, 35] }, 1: { k: [58, 59], c: { 0: { k: [52, 54], c: { 2: { k: [57], c: { 0: { k: [55, 56] } } } } } } }, 2: { k: [63, 70, 73], c: { 0: { k: [61, 62] } } }, 3: { k: [96] } } };

export function MultiWayDemo() {
  const root = useMemo(() => mwBuild(MW), []);
  const [key, setKey] = useState(62);
  const [i, setI] = useState(0);
  const steps = useMemo(() => mwSearch(root, key), [root, key]);
  const s = steps[Math.min(i, steps.length - 1)];
  const done = i >= steps.length - 1;
  return (
    <div className="rounded-2xl border-[1.5px] border-line bg-card p-4">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold">ค้นหา key</span>
        {[62, 51, 57, 96].map((k) => <button key={k} onClick={() => { setKey(k); setI(0); }} aria-pressed={k === key} className={pill(k === key)}>{k}</button>)}
      </div>
      <TreeViz234 root={root} hi={s.hi} mark={key} label="multi-way search tree จากสไลด์หน้า 10" />
      <p aria-live="polite" className="mt-2 min-h-12 rounded-xl bg-paper p-3">{s.explain}</p>
      <div className="mt-2 flex gap-2">
        <button disabled={i === 0} onClick={() => setI(i - 1)} className="min-h-11 rounded-xl border-[1.5px] border-line px-4 font-semibold disabled:opacity-40">ย้อนหลัง</button>
        <button disabled={done} onClick={() => setI(i + 1)} className="min-h-11 rounded-xl border-[1.5px] border-on-accent bg-accent px-4 font-semibold text-on-accent disabled:opacity-40">เดินหน้า</button>
        <button onClick={() => setI(0)} className="min-h-11 rounded-xl border-[1.5px] border-line px-4 font-semibold">เริ่มใหม่</button>
      </div>
    </div>
  );
}

export function NodeTypes() {
  const types: [string, Spec, string][] = [
    ["2-node", [[96], [[1]], [[2]]], "1 key, 2 ลิงก์"],
    ["3-node", [[30, 35], [[1]], [[2]], [[3]]], "2 key, 3 ลิงก์"],
    ["4-node", [[63, 70, 73], [[1]], [[2]], [[3]], [[4]]], "3 key, 4 ลิงก์"],
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {types.map(([name, spec, note]) => {
        const root = build(spec)!;
        return (
          <figure key={name} className="rounded-2xl border-[1.5px] border-line bg-card p-3 text-center">
            <TreeViz234 root={{ ...root, kids: [] }} label={name} />
            <figcaption className="mt-1 text-sm"><b lang="en" className="font-mono">{name}</b> {note}</figcaption>
          </figure>
        );
      })}
    </div>
  );
}

// ต้นไม้ที่ใช้ทดสอบนิยาม: ตัวตัดสินคือ is234 จริง ๆ ไม่ได้พิมพ์เฉลยเอง
const GALLERY: { name: string; spec: Spec; why: string }[] = [
  { name: "สไลด์หน้า 14", spec: [[10, 15, 24], [[2, 8]], [[12]], [[18]], [[32, 35]]], why: "ทุก node มี 1-3 key ใบอยู่ชั้นเดียวกัน" },
  { name: "ใบคนละชั้น", spec: [[10, 20], [[5]], [[15], [[12]], [[18]]], [[30]]], why: "ใบอยู่ลึกไม่เท่ากัน ผิด depth property" },
  { name: "มี 5-node", spec: [[3], [[1, 2]], [[4, 5, 6, 7]]], why: "node มี 4 key ซึ่งเกิน 3 (เป็นได้แค่ชั่วคราวตอน insert แบบ bottom-up)" },
  { name: "ลูกไม่ครบ", spec: [[10, 20], [[5]], [[15]]], why: "node 2 key ต้องมี 3 ลิงก์ ตัวนี้มีแค่ 2 (balance property ห้ามมีลิงก์ว่างใน internal node)" },
  { name: "key ผิดช่วง", spec: [[10], [[5, 12]], [[20]]], why: "12 อยู่ใน subtree ซ้ายของ 10 แต่มากกว่า 10 ผิดกฎ search tree" },
];
export function ValidGallery() {
  const [i, setI] = useState(0);
  const g = GALLERY[i];
  const root = useMemo(() => build(g.spec), [g]);
  const ok = is234(root);
  return (
    <div className="rounded-2xl border-[1.5px] border-line bg-card p-4">
      <div className="mb-2 flex flex-wrap gap-2">{GALLERY.map((x, k) => <button key={x.name} onClick={() => setI(k)} aria-pressed={k === i} className={pill(k === i).replace("font-mono ", "")}>{x.name}</button>)}</div>
      <TreeViz234 root={root} label={g.name} />
      <p className={`mt-2 rounded-xl border-[1.5px] p-3 ${ok ? "border-ok" : "border-bad"}`}><b>{ok ? "✓ เป็น 2-3-4 tree" : "✗ ไม่ใช่ 2-3-4 tree"}</b> {g.why}</p>
    </div>
  );
}

export function HeightDemo() {
  const [h, setH] = useState(3);
  const minKeys = 2 ** (h + 1) - 1;
  const maxKeys = 4 ** (h + 1) - 1;
  return (
    <div className="rounded-2xl border-[1.5px] border-line bg-card p-4">
      <label className="block text-sm font-semibold">ความสูง h = {h}
        <input type="range" min={0} max={8} value={h} onChange={(e) => setH(Number(e.target.value))} className="mt-1 block w-full max-w-md" />
      </label>
      <dl className="mt-3 grid gap-2 sm:grid-cols-3">
        <div className="rounded-xl bg-paper p-3"><dt className="text-sm text-ink-soft">key น้อยสุด (ทุก node เป็น 2-node)</dt><dd className="font-mono text-lg font-bold"><M tex={`2^{${h + 1}}-1 = ${minKeys}`} /></dd></div>
        <div className="rounded-xl bg-paper p-3"><dt className="text-sm text-ink-soft">key มากสุด (ทุก node เป็น 4-node)</dt><dd className="font-mono text-lg font-bold"><M tex={`4^{${h + 1}}-1 = ${maxKeys}`} /></dd></div>
        <div className="rounded-xl bg-paper p-3"><dt className="text-sm text-ink-soft">จำนวนใบ</dt><dd className="font-mono text-lg font-bold"><M tex={`2^{${h}} \\ldots 4^{${h}}`} /> = {2 ** h} ถึง {4 ** h}</dd></div>
      </dl>
      <p className="mt-2 text-sm text-ink-soft">ช่วงจำนวนใบมาจากเอกสาร TopDownDeletion ส่วนช่วงของ h ข้างล่างเป็นการแก้อสมการของเรา ตรงข้าม: ถ้ามี n key ความสูงจะอยู่ระหว่าง <M tex="\log_4(n+1)-1" /> ถึง <M tex="\log_2(n+1)-1" /></p>
    </div>
  );
}

const CMP: { label: string; tree: Spec; k: number }[] = [
  { label: "สไลด์หน้า 25: insert 30", tree: [[10, 15, 24], [[2, 8]], [[12]], [[18]], [[27, 32, 35]]], k: 30 },
  { label: "Hw04 ข้อ 4: insert 20", tree: [[30, 50, 70], [[10, 15, 25]], [[35, 40]], [[60]], [[80, 84, 87]]], k: 20 },
  { label: "Hw04 ข้อ 3: insert 6", tree: [[12], [[2, 7, 10], [[1]], [[3, 4, 5]], [[9]], [[11]]], [[15], [[14]], [[17]]]], k: 6 },
];
/** ใส่ key เดียวกันทั้งสองแบบ แล้วเทียบ: จำนวน split และหน้าตาต้นไม้สุดท้าย (อาจต่างกัน) */
export function SplitCompare() {
  const [i, setI] = useState(0);
  const c = CMP[i];
  const r = useMemo(() => {
    const a = insertBU(build(c.tree), c.k), b = insertTD(build(c.tree), c.k);
    const n = (s: typeof a) => s.filter((x) => x.explain.startsWith("split")).length;
    const ta = finalTree(a), tb = finalTree(b);
    return { ta, tb, na: n(a), nb: n(b), same: JSON.stringify(shape(ta)) === JSON.stringify(shape(tb)) };
  }, [c]);
  return (
    <div className="rounded-2xl border-[1.5px] border-line bg-card p-4">
      <div className="mb-2 flex flex-wrap gap-2">{CMP.map((x, k) => <button key={x.label} onClick={() => setI(k)} aria-pressed={k === i} className={pill(k === i).replace("font-mono ", "")}>{x.label}</button>)}</div>
      <p className="mb-1 text-sm text-ink-soft">ต้นไม้เริ่มต้น</p>
      <TreeViz234 root={build(c.tree)} label="ต้นไม้เริ่มต้น" />
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div><p className="text-sm font-semibold">bottom-up: split {r.na} ครั้ง</p><TreeViz234 root={r.ta} label="ผล bottom-up" /></div>
        <div><p className="text-sm font-semibold">top-down: split {r.nb} ครั้ง</p><TreeViz234 root={r.tb} label="ผล top-down" /></div>
      </div>
      <p className="mt-2 rounded-xl bg-paper p-3">{r.same ? "ครั้งนี้ผลเหมือนกัน แต่ไม่ได้เหมือนเสมอไป: top-down แยก 4-node ทุกตัวบนทางลงแม้ยังไม่จำเป็น จึงอาจ split มากกว่า และต้นไม้ต่างได้" : "ผลต่างกัน เพราะ top-down แยก 4-node ที่เจอบนทางลงทันที (key กลางขึ้น) ส่วน bottom-up รอจนล้นแล้วแยก 5-node (key ที่ 3 ขึ้น) โจทย์ Hw04 ระบุทุกข้อว่าใช้แบบไหน"}</p>
    </div>
  );
}
