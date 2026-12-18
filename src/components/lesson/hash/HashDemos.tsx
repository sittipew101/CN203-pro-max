"use client";

import { useState } from "react";
import { M } from "@/components/Math";
import { HashOpenViz } from "@/components/player/HashViz";
import { avgProbes, designN, hashOf, h2, loadFor, openBuild, probeIndex, spread, wordBase27, wordSum, type Cfg, type Scheme } from "@/lib/algorithms/hash";

const num = "min-h-11 rounded-xl border-[1.5px] border-line bg-paper px-3 font-mono text-base";
const pill = (on: boolean) => `min-h-11 rounded-xl border-[1.5px] px-3 font-medium ${on ? "border-on-accent bg-accent text-on-accent" : "border-line hover:bg-accent-soft"}`;
const nums = (s: string) => s.split(/[\s,]+/).filter(Boolean).map(Number).filter((x) => Number.isInteger(x) && x >= 0);
const r3 = (x: number) => Math.round(x * 1000) / 1000;

/** หน้า 3: key → h(k) → ช่อง ลองใส่ key เองแล้วดูว่าตกช่องไหน */
export function LookupDemo() {
  const [k, setK] = useState("44");
  const N = 13;
  const key = Number(k);
  const ok = k.trim() !== "" && Number.isInteger(key) && key >= 0;
  const h = ok ? hashOf(key, N) : -1;
  return (
    <div className="card p-4">
      <label className="text-sm font-semibold">key k
        <input value={k} onChange={(e) => setK(e.target.value)} inputMode="numeric" aria-label="key k" className={`${num} ml-2 w-28`} />
      </label>
      <p lang="en" className="mt-3 font-mono text-sm">{ok ? <>h({key}) = {key} mod {N} = <b>{h}</b></> : "ใส่จำนวนเต็มที่ไม่ติดลบ"}</p>
      <div className="mt-2"><HashOpenViz table={Array(N).fill(null)} hi={ok ? [h] : []} /></div>
      <p className="mt-2 text-sm text-ink-soft">ตารางขนาด N = {N} ว่างอยู่ ช่องที่ไฮไลต์คือที่ที่ key นี้จะไปอยู่ เข้าถึงได้ทันทีโดยไม่ต้องค้นทีละช่อง</p>
    </div>
  );
}

/** หน้า 6: กระจาย key 200, 205, ..., 595 ลงตารางขนาด N */
export function SpreadDemo() {
  const [N, setN] = useState(100);
  const keys = Array.from({ length: 80 }, (_, i) => 200 + 5 * i);
  const s = spread(keys, N);
  const prime = (n: number) => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return n > 1; };
  const max = Math.max(...s.buckets);
  return (
    <div className="card p-4">
      <p className="text-sm">key = {"{200, 205, 210, ..., 595}"} (80 ตัว) ใส่ h(k) = k mod N</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {[100, 101, 97, 90].map((v) => <button key={v} onClick={() => setN(v)} className={pill(N === v)}>N = {v}</button>)}
        <label className="text-sm font-semibold">N<input type="number" min={2} max={200} value={N} onChange={(e) => setN(Math.max(2, Math.min(200, Number(e.target.value) || 2)))} className={`${num} ml-2 w-24`} /></label>
      </div>
      <div role="img" aria-label={`จำนวน key ในแต่ละช่องของตารางขนาด ${N}`} className="mt-3 flex h-24 items-end gap-px">
        {s.buckets.map((c, i) => <span key={i} title={`ช่อง ${i}: ${c} ตัว`} className={`min-w-px flex-1 ${c > 1 ? "bg-accent" : c === 1 ? "bg-line" : "bg-faint"}`} style={{ height: `${Math.max(c / max, 0.04) * 100}%` }} />)}
      </div>
      <p className="mt-2 text-sm">ใช้ {s.used} ช่องจาก {N} · ช่องที่แน่นสุดมี {s.worst} ตัว · key ที่ชนกับตัวอื่น {s.colliding} จาก 80 · N {prime(N) ? "เป็น" : "ไม่เป็น"}จำนวนเฉพาะ</p>
      <p className="mt-1 text-sm text-ink-soft">N = 100 key ทุกตัวหารด้วย 5 ลงตัว จึงใช้ได้แค่ช่องที่เป็นพหุคูณของ 5 ส่วน N = 101 ไม่ชนเลย (หน้า 6)</p>
    </div>
  );
}

const WORDS = ["cats", "was", "tin", "give", "tend", "moan", "tick", "bails"];
/** หน้า 8-13: แปลงคำเป็นตัวเลขสองแบบ */
export function WordHash() {
  const [w, setW] = useState("cats");
  const clean = w.toLowerCase().replace(/[^a-z]/g, "").slice(0, 10);
  return (
    <div className="card p-4">
      <label className="text-sm font-semibold">คำ (a-z ไม่เกิน 10 ตัว)
        <input value={w} onChange={(e) => setW(e.target.value)} aria-label="คำ" className={`${num} ml-2 w-40`} />
      </label>
      <div lang="en" className="mt-3 font-mono text-sm">
        <p>Scheme 1 (บวกค่าตัวอักษร): <b>{clean ? wordSum(clean) : "-"}</b></p>
        <p>Scheme 2 (เลขฐาน 27): <b>{clean ? wordBase27(clean).toLocaleString("en-US") : "-"}</b></p>
      </div>
      <table className="mt-3 w-full text-sm">
        <thead><tr className="border-b-[1.5px] border-line text-left"><th className="py-1">คำ</th><th>Scheme 1</th><th>Scheme 2</th></tr></thead>
        <tbody>{WORDS.map((x) => <tr key={x} className="border-b border-faint"><td className="py-1 font-mono">{x}</td><td className="font-mono">{wordSum(x)}</td><td className="font-mono">{wordBase27(x).toLocaleString("en-US")}</td></tr>)}</tbody>
      </table>
      <p className="mt-2 text-sm text-ink-soft">Scheme 1 ให้ 43 ทั้งแปดคำ (ชนหมด) ส่วน Scheme 2 ไม่ชนเลย แต่ต้องมีตารางใหญ่ประมาณ <M tex="27^{10}" /> ช่อง เราคำนวณ h(cats) ได้ 60,337 สไลด์หน้า 12 พิมพ์ 60,339</p>
    </div>
  );
}

/** หน้า 11: load factor */
export function LoadFactor() {
  const [n, setN] = useState(50000);
  const [N, setN2] = useState(260);
  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm font-semibold">จำนวน item n<input type="number" min={1} value={n} onChange={(e) => setN(Math.max(1, Number(e.target.value) || 1))} className={`${num} mt-1 block w-32`} /></label>
        <label className="text-sm font-semibold">ขนาดตาราง N<input type="number" min={1} value={N} onChange={(e) => setN2(Math.max(1, Number(e.target.value) || 1))} className={`${num} mt-1 block w-32`} /></label>
      </div>
      <p lang="en" className="mt-3 font-mono text-sm">L = n / N = {n} / {N} = <b>{r3(n / N)}</b></p>
      <p className="mt-1 text-sm text-ink-soft">{n / N > 1 ? "L > 1: item มากกว่าช่อง open addressing ใส่ไม่หมด chaining ยังได้แต่ list ยาวเฉลี่ย L ตัว" : "L ≤ 1: ยังมีช่องว่างพอ L ยิ่งใกล้ 1 ยิ่งชนบ่อย"} ตัวอย่างหน้า 11 (50,000 / 260) ได้ประมาณ 192 คำต่อช่อง</p>
    </div>
  );
}

const SCH: { id: Scheme; label: string }[] = [{ id: "linear", label: "linear" }, { id: "quadratic", label: "quadratic" }, { id: "double", label: "double" }];
/** หน้า 24-26: ลำดับช่องที่แต่ละ key ลองในสามวิธี ใช้ดู primary/secondary clustering */
export function SeqCompare() {
  const [text, setText] = useState("18 44 31");
  const keys = nums(text).slice(0, 6);
  const N = 13;
  const cfgs: Cfg[] = [{ method: "linear", N }, { method: "quadratic", N }, { method: "double", N, c: 7 }];
  return (
    <div className="card p-4">
      <label className="text-sm font-semibold">key (N = 13, double ใช้ h2 = 7 − (k mod 7))
        <input value={text} onChange={(e) => setText(e.target.value)} aria-label="key" className={`${num} mt-1 block w-full max-w-sm`} />
      </label>
      <div className="mt-3 overflow-x-auto">
        <table lang="en" className="w-full min-w-[28rem] border-collapse text-sm">
          <thead><tr className="border-b-[1.5px] border-line text-left"><th className="py-1 pr-3">key</th><th className="pr-3">h(k)</th><th className="pr-3">h2(k)</th>{SCH.map((s) => <th key={s.id} className="pr-3">{s.label}: i = 0, 1, 2, 3, 4</th>)}</tr></thead>
          <tbody>{keys.map((k) => (
            <tr key={k} className="border-b border-faint font-mono"><td className="py-1 pr-3 font-bold">{k}</td><td className="pr-3">{hashOf(k, N)}</td><td className="pr-3">{h2(k, 7)}</td>
              {cfgs.map((c) => <td key={c.method} className="pr-3">{[0, 1, 2, 3, 4].map((i) => probeIndex(c, k, i)).join(", ")}</td>)}</tr>
          ))}</tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-ink-soft">ลอง 18 44 31: ทั้งสามตัวมี h(k) = 5 ใน linear และ quadratic ทั้งสามตัวเดินตามลำดับเดียวกัน (5, 6, ... และ 5, 6, 9, ...) ส่วน double hashing แยกทางกันตั้งแต่ครั้งที่สองเพราะ step size ขึ้นกับ key (หน้า 26-27)</p>
    </div>
  );
}

/** หน้า 22-28: ใส่ key ชุดเดียวกันลงตารางด้วยสามวิธี เทียบ probe length */
export function ClusterCompare({ preset }: { preset?: number[] }) {
  const [text, setText] = useState((preset ?? [18, 41, 22, 44, 59, 32, 31, 73]).join(" "));
  const [N, setN] = useState(13);
  const keys = [...new Set(nums(text))].slice(0, N);
  const cfgs: Cfg[] = [{ method: "linear", N }, { method: "quadratic", N }, { method: "double", N, c: Math.max(2, [7, 5, 3, 2].find((c) => c < N) ?? 2) }];
  const rs = cfgs.map((c) => openBuild(c, keys));
  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="min-w-0 flex-1 basis-56 text-sm font-semibold">key ตามลำดับ<input value={text} onChange={(e) => setText(e.target.value)} aria-label="key ตามลำดับ" className={`${num} mt-1 block w-full`} /></label>
        <label className="w-24 text-sm font-semibold">N<input type="number" min={3} max={31} value={N} onChange={(e) => setN(Math.max(3, Math.min(31, Number(e.target.value) || 3)))} className={`${num} mt-1 block w-full`} /></label>
      </div>
      <div className="mt-3 grid gap-3">
        {rs.map((r, x) => {
          const ok = r.probes.every((p) => Number.isFinite(p));
          return (
            <div key={x}>
              <p lang="en" className="mb-1 text-sm font-semibold">{SCH[x].label}{x === 2 ? ` (h2 = ${cfgs[2].c} − (k mod ${cfgs[2].c}))` : ""}</p>
              <HashOpenViz table={r.table} tail={r.table.map((c, i) => (c !== null && r.probes[keys.indexOf(c)] > 1 ? i : -1)).filter((i) => i >= 0)} />
              <p lang="en" className="mt-1 font-mono text-xs text-ink-soft">probe length: {r.probes.map((p) => (Number.isFinite(p) ? p : "overflow")).join(" ")} {ok ? `→ เฉลี่ย ${r3(r.probes.reduce((a, b) => a + b, 0) / keys.length)}` : ""}</p>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-sm text-ink-soft">ช่องสีอ่อนคือ key ที่ต้องลองมากกว่าหนึ่งครั้ง ค่าเริ่มต้นคือตัวอย่างหน้า 22, 25, 28 ซึ่งได้ 2.375, 1.75 และ 1.375</p>
    </div>
  );
}

const SCHEMES: { id: Scheme | "chaining"; label: string }[] = [{ id: "chaining", label: "separate chaining" }, { id: "linear", label: "linear probing" }, { id: "quadratic", label: "quadratic probing" }, { id: "double", label: "double hashing" }];
/** หน้า 30-31: ตารางสูตรค่าเฉลี่ย probe ตาม L */
export function AvgTable() {
  const [L, setL] = useState(0.5);
  return (
    <div className="card p-4">
      <label className="text-sm font-semibold">L = {L}
        <input type="range" min={0.05} max={0.95} step={0.05} value={L} onChange={(e) => setL(Number(e.target.value))} aria-label="load factor L" className="mt-1 block w-full max-w-md" />
      </label>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[26rem] border-collapse text-sm">
          <thead><tr className="border-b-[1.5px] border-line text-left"><th className="py-1">วิธี</th><th>ไม่เจอ (Not Found)</th><th>เจอ (Found)</th></tr></thead>
          <tbody>{SCHEMES.map((s) => <tr key={s.id} className="border-b border-faint"><td className="py-1" lang="en">{s.label}</td><td className="font-mono">{r3(avgProbes(s.id, L, false))}</td><td className="font-mono">{r3(avgProbes(s.id, L, true))}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-ink-soft">quadratic probing กับ double hashing ใช้สูตรเดียวกัน (หน้า 30) ที่ L = 0.5 ตาม linear ได้ 2.5 และ 1.5 (หน้า 31)</p>
    </div>
  );
}

/** หน้า 31 + เอกสาร How to design + Hw08 ข้อ 2ก: ออกแบบขนาดตารางจากเงื่อนไขจำนวน probe */
export function DesignCalc() {
  const [n, setN] = useState(10);
  const [s, setS] = useState<Scheme | "chaining">("linear");
  const [found, setFound] = useState(false);
  const [target, setTarget] = useState(5);
  const L = loadFor(s, found, target);
  const usable = s === "chaining" || L < 1;
  return (
    <div className="card p-4">
      <p className="text-sm">โจทย์แนว Hw08 ข้อ 2ก: ต้องการให้ค่าเฉลี่ยจำนวนการเทียบ key <b>ไม่เกิน</b> ค่าที่กำหนด หา L แล้วหา N</p>
      <div className="mt-2 flex flex-wrap items-end gap-3">
        <label className="text-sm font-semibold">จำนวน item n<input type="number" min={1} value={n} onChange={(e) => setN(Math.max(1, Number(e.target.value) || 1))} className={`${num} mt-1 block w-24`} /></label>
        <label className="text-sm font-semibold">วิธี
          <select value={s} onChange={(e) => setS(e.target.value as Scheme | "chaining")} className="mt-1 block min-h-11 rounded-xl border-[1.5px] border-line bg-paper px-3 text-base">{SCHEMES.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select>
        </label>
        <label className="text-sm font-semibold">ค้นหาแบบ
          <select value={found ? "f" : "u"} onChange={(e) => setFound(e.target.value === "f")} className="mt-1 block min-h-11 rounded-xl border-[1.5px] border-line bg-paper px-3 text-base"><option value="u">ไม่เจอ</option><option value="f">เจอ</option></select>
        </label>
        <label className="text-sm font-semibold">ค่าเฉลี่ยไม่เกิน<input type="number" min={1.01} step={0.5} value={target} onChange={(e) => setTarget(Math.max(1.01, Number(e.target.value) || 1.01))} className={`${num} mt-1 block w-24`} /></label>
      </div>
      <div lang="en" className="mt-3 font-mono text-sm">
        <p>L ≤ {usable ? r3(L) : "ไม่มีคำตอบ (L ≥ 1)"}</p>
        {usable && <p>N ≥ n / L = {r3(n / L)} → เลือกจำนวนเฉพาะ N = <b>{designN(n, L)}</b></p>}
      </div>
      <p className="mt-2 text-sm text-ink-soft">ค่าเริ่มต้นคือ Hw08 ข้อ 2ก: linear, ไม่เจอ ≤ 5 ได้ L = 2/3 (ไม่ใช่ 4/3 เพราะ L ต้อง &lt; 1) แล้ว N = 15 ปัดเป็นจำนวนเฉพาะ 17 ที่ L = 2/3 ค้นแบบเจอได้เฉลี่ย 2 ครั้ง</p>
    </div>
  );
}
