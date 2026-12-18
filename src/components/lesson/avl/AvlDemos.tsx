"use client";

import { useState } from "react";
import { AvlViz } from "@/components/player/AvlViz";
import { bf, build, fibTree, height, minLeaves, minNodes, restructure, tree, unbalancedNodes, type N, type Spec } from "@/lib/algorithms/avl";

const Card = ({ children }: { children: React.ReactNode }) => <div className="rounded-2xl border-[1.5px] border-line bg-card p-4">{children}</div>;
const pill = (on: boolean) => `min-h-11 rounded-xl border-[1.5px] px-3 font-mono text-sm ${on ? "border-on-accent bg-accent font-bold text-on-accent" : "border-line"}`;

const Pick = ({ v, set, name }: { v: number; set: (n: number) => void; name: string }) => (
  <div role="group" aria-label={name} className="flex flex-wrap items-center gap-2">
    <span lang="en" className="w-10 font-mono font-semibold">{name}</span>
    {[-1, 0, 1, 2, 3].map((n) => <button key={n} aria-pressed={n === v} onClick={() => set(n)} className={pill(n === v)}>{n}</button>)}
  </div>
);

/** 3a.1: ลองปรับความสูงซ้าย/ขวา แล้วดู BF และผลตัดสิน */
export function BfCalc() {
  const [hl, setHl] = useState(1);
  const [hr, setHr] = useState(2);
  const b = hr - hl;
  const ok = Math.abs(b) <= 1;
  return (
    <Card>
      <p className="mb-3 text-sm text-ink-soft">เลือกความสูงของ subtree ซ้ายกับขวา ต้นไม้ว่างสูง −1</p>
      <div className="space-y-2"><Pick v={hl} set={setHl} name="h_L" /><Pick v={hr} set={setHr} name="h_R" /></div>
      <p lang="en" className="mt-4 font-mono text-lg">BF = h_R − h_L = {hr} − ({hl}) = <b>{b > 0 ? `+${b}` : b}</b></p>
      <p role="status" className={`mt-1 font-semibold ${ok ? "text-ok" : "text-bad"}`}><span aria-hidden>{ok ? "✓ " : "✗ "}</span>{ok ? "node นี้สมดุล (BF เป็น −1, 0 หรือ +1)" : "node นี้ไม่สมดุล ต้องหมุน"}</p>
    </Card>
  );
}

const G: { label: string; src: string; t: Spec | null }[] = [
  { label: "(a) ต้นไม้ว่าง", src: "หน้า 4", t: null },
  { label: "(b) node เดียว", src: "หน้า 4", t: [6] },
  { label: "(c) สอง node", src: "หน้า 4", t: [6, [3]] },
  { label: "(d) สาม node", src: "หน้า 4", t: [6, [3], [8]] },
  { label: "(e) ไม่ใช่ AVL #1", src: "หน้า 4", t: [6, [3, [1]]] },
  { label: "(e) ไม่ใช่ AVL #2", src: "หน้า 4", t: [6, [3, null, [5]]] },
  { label: "(e) ไม่ใช่ AVL #3", src: "หน้า 4", t: [6, null, [8, [7]]] },
  { label: "(e) ไม่ใช่ AVL #4", src: "หน้า 4", t: [6, null, [8, null, [9]]] },
  { label: "(f) AVL", src: "หน้า 5", t: [44, [17, null, [32]], [78, [50, [48], [62]], [88]]] },
  { label: "(g) ไม่ใช่ AVL", src: "หน้า 5", t: [40, [20, [10, [5], [15, [12]]], [30]], [50, [45, null, [47]], [60]]] },
];
/** 3a.2: ตัวอย่างทุกต้นจากสไลด์ ผลตัดสินคำนวณจากต้นไม้จริง */
export function Gallery() {
  const [k, setK] = useState(4);
  const g = G[k];
  const t = tree(g.t);
  const bad = unbalancedNodes(t);
  return (
    <Card>
      <div role="group" aria-label="ตัวอย่างจากสไลด์" className="flex flex-wrap gap-2">
        {G.map((x, i) => <button key={x.label} aria-pressed={i === k} onClick={() => setK(i)} className={pill(i === k).replace("font-mono", "")}>{x.label}</button>)}
      </div>
      <div className="mt-3"><AvlViz root={t} focus={bad.map((n) => n.id)} /></div>
      <p role="status" className={`font-semibold ${bad.length ? "text-bad" : "text-ok"}`}>
        <span aria-hidden>{bad.length ? "✗ " : "✓ "}</span>
        {bad.length ? `ไม่ใช่ AVL: node ${bad.map((n) => `${n.key} มี BF ${bf(n) > 0 ? "+" : ""}${bf(n)}`).join(", ")}` : "เป็น AVL: ทุก node มี BF −1, 0 หรือ +1"}
        <span className="ml-2 font-normal text-ink-soft">(สไลด์{g.src})</span>
      </p>
    </Card>
  );
}

/** 3a.3: AVL ที่เล็กที่สุดสำหรับความสูง h */
export function MinNodesDemo() {
  const [h, setH] = useState(4);
  const t = fibTree(h);
  return (
    <Card>
      <div role="group" aria-label="ความสูง h" className="flex flex-wrap items-center gap-2">
        <span lang="en" className="font-mono font-semibold">h =</span>
        {[0, 1, 2, 3, 4, 5, 6].map((n) => <button key={n} aria-pressed={n === h} onClick={() => setH(n)} className={pill(n === h)}>{n}</button>)}
      </div>
      <div className="mt-3"><AvlViz root={t} showBf={false} label={`AVL tree สูง ${h} ที่มี node น้อยที่สุด`} /></div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div><dt className="text-sm text-ink-soft">node น้อยสุด N(h)</dt><dd className="font-mono text-2xl font-bold">{minNodes(h)}</dd></div>
        <div><dt className="text-sm text-ink-soft">leaf น้อยสุด L(h)</dt><dd className="font-mono text-2xl font-bold">{minLeaves(h)}</dd></div>
        <div><dt className="text-sm text-ink-soft">ถ้าเป็น BST ธรรมดา</dt><dd className="font-mono text-2xl font-bold">{h + 1}</dd></div>
      </dl>
      <p className="mt-2 text-sm text-ink-soft">ตัวอย่างของเรา: ต้นนี้ซ้ายสูง h−1 ขวาสูง h−2 ทุกชั้น จึงมี node น้อยที่สุด ตัวเลข N(h) กับ L(h) นับจากต้นนี้โดยตรง ไม่ใช่จากสูตร</p>
    </Card>
  );
}

const CASES: { n: 1 | 2 | 3 | 4; name: string; before: Spec }[] = [
  { n: 1, name: "single: ขวา-ขวา", before: [10, null, [20, null, [30]]] },
  { n: 2, name: "single: ซ้าย-ซ้าย", before: [30, [20, [10]]] },
  { n: 3, name: "double: ขวา-ซ้าย", before: [10, null, [30, [20]]] },
  { n: 4, name: "double: ซ้าย-ขวา", before: [30, [10, null, [20]]] },
];
/** 3a.4: สี่แบบของการหมุน คำนวณหลังหมุนจาก restructure ตัวเดียวกับตัวเล่น */
export function RotationCases() {
  const [c, setC] = useState(0);
  const cs = CASES[c];
  const z = tree(cs.before)!;
  const y = (z.l ?? z.r)!;
  const x = (y.l ?? y.r)!;
  const after = restructure(z, y, x);
  const tags = { [z.id]: "z", [y.id]: "y", [x.id]: "x" };
  return (
    <Card>
      <div role="group" aria-label="case ของการหมุน" className="flex flex-wrap gap-2">
        {CASES.map((x, i) => <button key={x.n} aria-pressed={i === c} onClick={() => setC(i)} className={pill(i === c).replace("font-mono", "")}>case {x.n}</button>)}
      </div>
      <p className="mt-2 font-semibold">{cs.name} (สไลด์หน้า {cs.n <= 2 ? 13 : 14})</p>
      <div className="mt-2 grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div><p className="text-sm text-ink-soft">ก่อนหมุน</p><AvlViz root={z} tags={tags} showBf={false} focus={[z.id]} /></div>
        <p aria-hidden className="text-center text-2xl">→</p>
        <div><p className="text-sm text-ink-soft">หลังหมุน</p><AvlViz root={after.root} tags={tags} showBf={false} /></div>
      </div>
      <p className="mt-2 text-sm text-ink-soft">ตัวอย่างของเรา ใช้ key 10, 20, 30 เพื่อให้เห็นรูปร่าง ในข้อสอบ z, y, x มี subtree ห้อยอยู่ (T0 ถึง T3 ในสไลด์) ซึ่งย้ายตามไปโดยลำดับซ้ายไปขวาไม่เปลี่ยน</p>
    </Card>
  );
}

/** 3a.6: insert 1, 2, 3, ... เรียงลำดับ BST ธรรมดากลายเป็นโซ่ AVL ยังเตี้ย */
export function SortedInsertDemo() {
  const [n, setN] = useState(10);
  const t: N | null = build(Array.from({ length: n }, (_, i) => i + 1));
  return (
    <Card>
      <label className="flex flex-wrap items-center gap-3 font-semibold">
        insert 1, 2, 3, … จนถึง
        <input type="range" min={1} max={14} value={n} onChange={(e) => setN(+e.target.value)} className="min-h-11 w-48" />
        <output className="font-mono text-lg">{n}</output>
      </label>
      <div className="mt-2"><AvlViz root={t} /></div>
      <dl className="grid grid-cols-2 gap-3">
        <div><dt className="text-sm text-ink-soft">สูงของ AVL</dt><dd className="font-mono text-2xl font-bold">{height(t)}</dd></div>
        <div><dt className="text-sm text-ink-soft">สูงของ BST ธรรมดา (เป็นโซ่)</dt><dd className="font-mono text-2xl font-bold">{n - 1}</dd></div>
      </dl>
    </Card>
  );
}
