"use client";

import { useMemo, useState } from "react";
import { M } from "@/components/Math";
import { BTreeViz } from "@/components/player/BTreeViz";
import { bBuild, bDelete, bFinal, bHeight, bInsert, bNodes, bSearch, bWhyInvalid, bCountKeys, type BN, type BSpec } from "@/lib/algorithms/btree";
import { maxHeight, maxKeys, maxNodes, minKeys } from "@/lib/algorithms/btreeMath";

const pill = (on: boolean) => `min-h-11 rounded-xl border-[1.5px] px-3 font-mono font-medium ${on ? "border-on-accent bg-accent text-on-accent" : "border-line hover:bg-accent-soft"}`;
const leaf = (s: string): BSpec => [s.split(" ")];
const num = "min-h-11 rounded-xl border-[1.5px] border-line bg-paper px-3 font-mono text-base";

// สไลด์หน้า 5
export const SLIDE5: BSpec = [["M"], [["D", "H"], leaf("B C"), leaf("F G"), leaf("J K L")], [["Q", "U", "X"], leaf("N P"), leaf("R S"), leaf("V W"), leaf("Y Z")]];

/** สไลด์หน้า 3-5: กดเลือก node ดู field n[x], leaf[x], key_i[x], c_i[x] */
export function NodeFields() {
  const root = useMemo(() => bBuild(SLIDE5)!, []);
  const all = useMemo(() => bNodes(root), [root]);
  const [id, setId] = useState(all[1].id);
  const x = all.find((n) => n.id === id)!;
  return (
    <div className="card p-4">
      <BTreeViz root={root} hi={[id]} pick={setId} picked={[id]} label="ต้นไม้ตัวอย่างจากสไลด์หน้า 5 กดเลือก node" />
      <p className="mt-1 text-center text-sm text-ink-soft">กด node เพื่อดู field ของมัน</p>
      <div lang="en" className="mx-auto mt-3 grid max-w-xl gap-1 font-mono text-sm">
        <div className="flex flex-wrap gap-1">
          <span className="rounded border-[1.5px] border-line bg-accent-soft px-2 py-1">n[x] = {x.keys.length}</span>
          <span className="rounded border-[1.5px] border-line bg-accent-soft px-2 py-1">leaf[x] = {String(!x.kids.length)}</span>
        </div>
        <div className="flex flex-wrap gap-1">
          {x.keys.map((k, i) => <span key={i} className="rounded border-[1.5px] border-line px-2 py-1">key_{i + 1}[x] = {k}</span>)}
        </div>
        <div className="flex flex-wrap gap-1">
          {x.kids.length ? x.kids.map((c, i) => <span key={i} className="rounded border-[1.5px] border-line px-2 py-1">c_{i + 1}[x] → ({c.keys.join(" ")})</span>) : <span className="text-ink-soft">ใบไม่มีลูก: c_i[x] เป็น null ทุกตัว</span>}
        </div>
      </div>
    </div>
  );
}

const GALLERY: { name: string; t: number; spec: BSpec }[] = [
  { name: "ต้นไม้หน้า 5", t: 2, spec: SLIDE5 },
  { name: "ใบมี key น้อยไป", t: 3, spec: [["G", "M"], leaf("A B"), leaf("J"), leaf("N O")] },
  { name: "ใบอยู่คนละชั้น", t: 2, spec: [["M"], [["D"], leaf("B C"), leaf("F G")], leaf("N P")] },
  { name: "node ล้น", t: 2, spec: [["M"], leaf("A B C D"), leaf("N P")] },
  { name: "key ผิดช่วง", t: 2, spec: [["M"], leaf("B C"), leaf("A P")] },
  { name: "root มี key เดียวก็ได้", t: 3, spec: [["M"], leaf("A B"), leaf("N P")] },
];

/** สไลด์หน้า 3-6: ตัดสินว่าเป็น B-tree ที่ minimum degree t หรือไม่ ผู้ตัดสินคือ bWhyInvalid จริง ไม่ได้พิมพ์เฉลย */
export function ValidCheck() {
  const [gi, setGi] = useState(0);
  const g = GALLERY[gi];
  const [t, setT] = useState(g.t);
  const [shown, setShown] = useState(false);
  const root = useMemo(() => bBuild(g.spec), [g]);
  const why = bWhyInvalid(root, t);
  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-center gap-2">
        {GALLERY.map((x, i) => <button key={x.name} onClick={() => { setGi(i); setT(x.t); setShown(false); }} aria-pressed={i === gi} className={pill(i === gi).replace("font-mono", "")}>{x.name}</button>)}
      </div>
      <BTreeViz root={root} label={g.name} />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <label className="text-sm font-semibold">minimum degree t
          <select value={t} onChange={(e) => { setT(Number(e.target.value)); setShown(false); }} className={`ml-2 ${num}`}>{[2, 3, 4].map((v) => <option key={v}>{v}</option>)}</select>
        </label>
        <span className="text-sm text-ink-soft">แต่ละ node (ยกเว้น root) มี {t - 1} ถึง {2 * t - 1} key</span>
        <button onClick={() => setShown(true)} className="min-h-11 rounded-xl border-[1.5px] border-on-accent bg-accent px-4 font-semibold text-on-accent">ตัดสิน</button>
      </div>
      {shown && <p role="status" className={`mt-2 rounded-xl border-[1.5px] p-3 ${why ? "border-bad text-bad" : "border-ok text-ok"}`}>{why ? `ไม่ใช่ B-tree ที่ t = ${t}: ${why}` : `เป็น B-tree ที่ t = ${t}`}</p>}
    </div>
  );
}

/** สไลด์หน้า 7-11 และเฉลย Hw05: ความสูง จำนวน key สูงสุดและต่ำสุด */
export function HeightCalc() {
  const [t, setT] = useState(500);
  const [h, setH] = useState(2);
  const [n, setN] = useState(1_000_000);
  const hMax = maxHeight(n, t);
  return (
    <div className="card p-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <h3 className="font-semibold">สูงเท่านี้เก็บ key ได้เท่าไร</h3>
          <div className="mt-2 flex flex-wrap items-end gap-3">
            <label className="text-sm font-semibold">t<input type="number" min={2} max={1000} value={t} onChange={(e) => setT(Math.max(2, Math.min(1000, Number(e.target.value) || 2)))} className={`mt-1 block w-24 ${num}`} /></label>
            <label className="text-sm font-semibold">h<input type="number" min={0} max={6} value={h} onChange={(e) => setH(Math.max(0, Math.min(6, Number(e.target.value) || 0)))} className={`mt-1 block w-20 ${num}`} /></label>
          </div>
          <dl className="mt-3 space-y-1 text-sm">
            <div>จำนวน node สูงสุด <M tex={`1 + 2t + \\dots + (2t)^{h} = ${maxNodes(t, h).toLocaleString("en-US")}`} /></div>
            <div>จำนวน key สูงสุด <M tex={`(2t)^{h+1} - 1 = ${maxKeys(t, h).toLocaleString("en-US")}`} /></div>
            <div>จำนวน key ต่ำสุดที่สูง h <M tex={`2t^{h} - 1 = ${minKeys(t, h).toLocaleString("en-US")}`} /></div>
          </dl>
          <p className="mt-2 text-sm text-ink-soft">t = 500, h = 2 ได้ 999,999,999 ≈ 1,000,000,000 ตรงกับสไลด์หน้า 7</p>
        </div>
        <div>
          <h3 className="font-semibold">เก็บ n key สูงได้อย่างมากเท่าไร</h3>
          <div className="mt-2 flex flex-wrap items-end gap-3">
            <label className="text-sm font-semibold">n<input type="number" min={1} value={n} onChange={(e) => setN(Math.max(1, Math.min(1e12, Math.floor(Number(e.target.value) || 1))))} className={`mt-1 block w-40 ${num}`} /></label>
          </div>
          <div className="mt-3 text-sm">
            <M tex={`h \\le \\log_t \\frac{n+1}{2}`} /> ที่ t = {t} ได้ <b lang="en" className="font-mono">h_max = {hMax}</b>
          </div>
          <p className="mt-2 text-sm text-ink-soft">เทียบ n = 1,000,000: 2-3-4 tree (t = 2) ได้ 18, B-tree t = 4 ได้ 9 (เฉลย Hw05 ข้อ 2)</p>
        </div>
      </div>
    </div>
  );
}

/** หน้า 15-16 และ 45: นับ disk-read ของ search หรือ delete ทุก key ในต้นไม้หน้า 5 ผลมาจากเอนจินจริง */
export function OpCostTable({ op }: { op: "search" | "delete" }) {
  const t = 2;
  const keys = useMemo(() => "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").filter((c) => c !== "A" && c !== "I" && c !== "O" && c !== "T"), []);
  const rows = useMemo(() => {
    const root = bBuild(SLIDE5);
    return keys.map((k) => {
      const st = op === "search" ? bSearch(root, t, k) : bDelete(root, t, k);
      const end = st[st.length - 1];
      const acts = st.filter((s) => s.code === "keyFromLeft" || s.code === "keyFromRight" || s.code === "joinNodes").map((s) => (s.code === "joinNodes" ? "fusion" : "transfer"));
      return { k, read: end.vars.read, write: end.vars.write, found: end.vars.found, acts, h: bHeight(bFinal(st)) };
    });
  }, [keys, op]);
  const h = bHeight(bBuild(SLIDE5));
  return (
    <div className="card overflow-x-auto p-4">
      <p className="text-sm">ต้นไม้หน้า 5 สูง h = {h} (t = {t}) แต่ละแถวคือการ {op} key นั้นหนึ่งครั้งจากต้นไม้ตั้งต้นเดิม</p>
      <table lang="en" className="mt-2 w-full min-w-[28rem] text-left font-mono text-sm">
        <thead><tr className="border-b-[1.5px] border-line"><th className="py-1 pr-3">key</th><th className="pr-3">disk-read</th>{op === "delete" && <><th className="pr-3">disk-write</th><th>transfer / fusion</th></>}{op === "search" && <th>ผล</th>}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.k} className="border-b border-faint"><td className="py-1 pr-3 font-bold">{r.k}</td><td className="pr-3">{r.read}</td>{op === "delete" && <><td className="pr-3">{r.write}</td><td>{r.acts.join(", ") || "-"}</td></>}{op === "search" && <td>{r.found ? "เจอ" : "ไม่เจอ"}</td>}</tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-sm text-ink-soft">disk-read ไม่เกิน h = {h} ในทุกแถว (root ไม่นับเพราะอยู่ใน memory แล้ว){op === "delete" ? " แต่ delete อาจอ่านเพิ่มเมื่อดู sibling ข้างเคียง ตัวเลขในตารางนับตามบรรทัด DISK-READ ใน pseudocode" : ""}</p>
    </div>
  );
}

/** หน้า 18-19: ปรับ t ดู split node เต็ม (2t-1 key) */
export function SplitDemo() {
  const [t, setT] = useState(4);
  const letters = "PQRSTUVWXYZABCDEFGH".slice(0, 2 * t - 1).split("");
  const med = letters[t - 1];
  const left = letters.slice(0, t - 1), right = letters.slice(t);
  const before = bBuild([letters]);
  const after = bBuild([[med], [left], [right]]);
  return (
    <div className="card p-4">
      <label className="text-sm font-semibold">minimum degree t
        <select value={t} onChange={(e) => setT(Number(e.target.value))} className={`ml-2 ${num}`}>{[2, 3, 4, 5].map((v) => <option key={v}>{v}</option>)}</select>
      </label>
      <div className="mt-2 grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
        <div><p className="text-center text-sm">y เต็ม มี 2t-1 = {2 * t - 1} key</p><BTreeViz root={before} mark={med} label="node เต็มก่อน split" /></div>
        <span aria-hidden className="text-center text-2xl">→</span>
        <div><p className="text-center text-sm">key กลาง (<b lang="en" className="font-mono">key_t = {med}</b>) ขึ้นพ่อ เหลือ t-1 = {t - 1} key ทั้งสองข้าง</p><BTreeViz root={after} mark={med} label="หลัง split" /></div>
      </div>
    </div>
  );
}

/** หน้า 22: ต้นทุนของ split ตาม t */
export function SplitCost() {
  return (
    <div className="card overflow-x-auto p-4">
      <table lang="en" className="w-full min-w-[26rem] text-left font-mono text-sm">
        <thead><tr className="border-b-[1.5px] border-line"><th className="py-1 pr-3">t</th><th className="pr-3">key ที่คัดลอก (t-1)</th><th className="pr-3">ลูกที่คัดลอก (t)</th><th>disk-write</th></tr></thead>
        <tbody>{[2, 3, 4, 10, 100, 500].map((t) => <tr key={t} className="border-b border-faint"><td className="py-1 pr-3 font-bold">{t}</td><td className="pr-3">{t - 1}</td><td className="pr-3">{t}</td><td>3 (y, z, x)</td></tr>)}</tbody>
      </table>
      <p className="mt-2 text-sm text-ink-soft">จำนวนรอบของ loop โตตาม t จึง CPU <M tex="O(t)" /> แต่ disk-write เป็น 3 ครั้งเสมอ <M tex="O(1)" /></p>
    </div>
  );
}

/** Hw06 ข้อ 1 (ปลายภาค 2555): เทียบลำดับการ insert ความสูงที่ได้ผลจริงจากเอนจิน */
export function InsertOrderDemo() {
  const [t, setT] = useState(2);
  const [text, setText] = useState("1 2 3 4 5 6 7 8 9 10");
  const [text2, setText2] = useState("3 4 5 1 8 10 9 6 2 7");
  const res = (s: string) => {
    const ks = s.split(/[\s,]+/).filter(Boolean).map(Number);
    if (ks.length === 0 || ks.length > 30 || ks.some((x) => !Number.isInteger(x)) || new Set(ks).size !== ks.length) return null;
    let r: BN | null = null, splits = 0, reads = 0;
    for (const k of ks) { const st = bInsert(r, t, k); r = bFinal(st); splits += st.filter((x) => x.code === "splitChild").length; reads += st[st.length - 1].vars.read as number; }
    return { r, splits, reads, h: bHeight(r), n: bCountKeys(r) };
  };
  const a = useMemo(() => res(text), [text, t]); // eslint-disable-line react-hooks/exhaustive-deps
  const b = useMemo(() => res(text2), [text2, t]); // eslint-disable-line react-hooks/exhaustive-deps
  const col = (label: string, v: string, set: (s: string) => void, r: ReturnType<typeof res>) => (
    <div className="min-w-0">
      <label className="text-sm font-semibold">{label}<input value={v} onChange={(e) => set(e.target.value)} spellCheck={false} aria-invalid={!r} className={`mt-1 block w-full ${num}`} /></label>
      {r ? (
        <>
          <BTreeViz root={r.r} label={label} />
          <p className="text-sm">สูง <b className="font-mono">h = {r.h}</b> split {r.splits} ครั้ง disk-read รวม {r.reads}</p>
        </>
      ) : <p role="alert" className="mt-2 text-bad">ใส่จำนวนเต็มไม่ซ้ำ ไม่เกิน 30 ตัว คั่นด้วยเว้นวรรค</p>}
    </div>
  );
  return (
    <div className="card p-4">
      <label className="text-sm font-semibold">minimum degree t<select value={t} onChange={(e) => setT(Number(e.target.value))} className={`ml-2 ${num}`}>{[2, 3, 4].map((v) => <option key={v}>{v}</option>)}</select></label>
      <div className="mt-2 grid gap-4 lg:grid-cols-2">
        {col("ลำดับที่ 1 (ค่าเริ่มต้น: เรียงน้อยไปมาก)", text, setText, a)}
        {col("ลำดับที่ 2 (ค่าเริ่มต้น: ลำดับของ Hw06 ข้อ 1)", text2, setText2, b)}
      </div>
      <p className="mt-2 text-sm text-ink-soft">เอา key เดียวกันมาใส่คนละลำดับ ได้ต้นไม้คนละทรงและคนละความสูง ลองเปลี่ยน t ดู</p>
    </div>
  );
}


/** หน้า 8-9: ความสูงของ binary tree สมดุลเทียบกับ B-tree ตัวเลขจากสูตร ไม่ใช่ตัวเลขที่พิมพ์เอง (ตัวอย่างของเรา) */
export function DiskCompare() {
  const ns = [1_000, 100_000, 1_000_000, 100_000_000, 1_000_000_000];
  const bst = (n: number) => Math.floor(Math.log2(n));
  return (
    <div className="card overflow-x-auto p-4">
      <table lang="en" className="w-full min-w-[30rem] text-left font-mono text-sm">
        <thead><tr className="border-b-[1.5px] border-line"><th className="py-1 pr-3">n key</th><th className="pr-3">binary tree สมดุลเต็ม</th><th className="pr-3">B-tree t=2</th><th className="pr-3">t=50</th><th>t=500</th></tr></thead>
        <tbody>{ns.map((n) => <tr key={n} className="border-b border-faint"><td className="py-1 pr-3 font-bold">{n.toLocaleString("en-US")}</td><td className="pr-3">{bst(n)}</td><td className="pr-3">≤ {maxHeight(n, 2)}</td><td className="pr-3">≤ {maxHeight(n, 50)}</td><td>≤ {maxHeight(n, 500)}</td></tr>)}</tbody>
      </table>
      <p className="mt-2 text-sm text-ink-soft">ตัวเลขคือความสูง h ซึ่งเป็นสัดส่วนกับจำนวนครั้งที่ต้องอ่านดิสก์ (หน้า 9) ช่อง binary tree ใช้ <M tex="\lfloor \log_2 n \rfloor" /> ของต้นไม้ที่สมดุลที่สุด ส่วน B-tree ใช้ขอบบน h_max จากสูตรหน้า 11</p>
    </div>
  );
}

/** หน้า 12: กด node ดูว่าต้อง disk-read กี่ครั้งถึงจะมี node นั้นใน memory (root อยู่ใน memory แล้ว) */
export function ReadDepth() {
  const root = useMemo(() => bBuild(SLIDE5)!, []);
  const depth = useMemo(() => { const m = new Map<number, number>(); const go = (n: BN, d: number) => { m.set(n.id, d); n.kids.forEach((c) => go(c, d + 1)); }; go(root, 0); return m; }, [root]);
  const [id, setId] = useState(root.id);
  const n = bNodes(root).find((x) => x.id === id)!;
  return (
    <div className="card p-4">
      <BTreeViz root={root} hi={[id]} pick={setId} picked={[id]} label="กด node เพื่อดูจำนวน disk-read" />
      <p aria-live="polite" className="mt-1 text-center">node (<b lang="en" className="font-mono">{n.keys.join(" ")}</b>) อยู่ลึก {depth.get(id)} ชั้น ต้อง disk-read {depth.get(id)} ครั้งก่อนจะใช้ได้{depth.get(id) === 0 ? " (root อยู่ใน memory แล้ว ตามข้อสมมติ (a))" : ""}</p>
    </div>
  );
}
