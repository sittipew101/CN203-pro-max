"use client";

import { useState } from "react";
import { fromAdj, type Graph } from "@/lib/algorithms/graph";
import { GraphViz, type Pos } from "@/components/player/GraphViz";

const pill = (on: boolean) => `min-h-11 rounded-xl border-[1.5px] px-3 font-medium ${on ? "border-on-accent bg-accent text-on-accent" : "border-line hover:bg-accent-soft"}`;
const num = "min-h-11 rounded-xl border-[1.5px] border-line bg-paper px-3 font-mono text-base";

// สไลด์หน้า 4: E = {(1,2),(2,2),(2,4),(2,5),(4,1),(4,5),(5,4),(6,3)}
const g4 = fromAdj(["1", "2", "3", "4", "5", "6"], { 1: [["2", 1]], 2: [["2", 1], ["4", 1], ["5", 1]], 3: [], 4: [["1", 1], ["5", 1]], 5: [["4", 1]], 6: [["3", 1]] }, true);
const p4: Pos = { 1: [12, 8], 2: [42, 8], 4: [12, 42], 5: [42, 42], 3: [78, 8], 6: [78, 42] };
// สไลด์หน้า 10: adjacency list 1:2,4 2:5 3:5,6 4:2 5:4 6:6
const g10 = fromAdj(["1", "2", "3", "4", "5", "6"], { 1: [["2", 1], ["4", 1]], 2: [["5", 1]], 3: [["5", 1], ["6", 1]], 4: [["2", 1]], 5: [["4", 1]], 6: [["6", 1]] }, true);
const p10: Pos = { 1: [12, 8], 2: [42, 8], 3: [78, 8], 4: [12, 42], 5: [42, 42], 6: [78, 42] };
// สไลด์หน้า 11 และ 13: undirected 5 vertex
const g11 = fromAdj(["1", "2", "3", "4", "5"], { 1: [["2", 1], ["5", 1]], 2: [["1", 1], ["3", 1], ["4", 1], ["5", 1]], 3: [["2", 1], ["4", 1]], 4: [["2", 1], ["3", 1], ["5", 1]], 5: [["1", 1], ["2", 1], ["4", 1]] }, false);
const p11: Pos = { 1: [12, 8], 2: [46, 8], 3: [86, 26], 4: [60, 44], 5: [12, 44] };

const has = (g: Graph, u: string, v: string) => g.adj[u].some(([x]) => x === v);

/** คลิก vertex ดู degree และเพื่อนบ้าน แล้วลองพิมพ์ path ให้เครื่องตรวจ (กราฟหน้า 4) */
export function TermDemo() {
  const [sel, setSel] = useState("2");
  const [path, setPath] = useState("1 2 4 5");
  const out = g4.adj[sel].length;
  const inn = g4.V.filter((u) => has(g4, u, sel)).length;
  const p = path.split(/[\s,<>]+/).filter(Boolean);
  const bad = p.findIndex((v, i) => !g4.V.includes(v) || (i > 0 && !has(g4, p[i - 1], v)));
  const k = p.length - 1;
  const simple = new Set(p).size === p.length;
  const loopEdge = has(g4, sel, sel);
  return (
    <div className="card p-4">
      <p className="mb-2 text-sm font-semibold">กราฟหน้า 4 · กด vertex เพื่อดู degree</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="เลือก vertex">{g4.V.map((v) => <button key={v} aria-pressed={sel === v} onClick={() => setSel(v)} className={`${pill(sel === v)} font-mono`}>{v}</button>)}</div>
      <div className="mt-3 grid gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <GraphViz g={g4} pos={p4} weighted={false} focus={[sel]} label="กราฟมีทิศทาง 6 vertex จากสไลด์หน้า 4" />
        <dl className="space-y-1 text-base">
          <div className="flex gap-2"><dt className="text-ink-soft">out-degree ของ {sel}</dt><dd className="font-mono font-bold">{out}</dd></div>
          <div className="flex gap-2"><dt className="text-ink-soft">in-degree ของ {sel}</dt><dd className="font-mono font-bold">{inn}</dd></div>
          <div className="flex gap-2"><dt className="text-ink-soft">edge ที่ออกจาก {sel}</dt><dd lang="en" className="font-mono">{g4.adj[sel].map(([v]) => `(${sel},${v})`).join(" ") || "ไม่มี"}</dd></div>
          <div className="flex gap-2"><dt className="text-ink-soft">vertex ที่ adjacent to {sel}</dt><dd lang="en" className="font-mono">{g4.adj[sel].map(([v]) => v).join(" ") || "ไม่มี"}</dd></div>
          {loopEdge && <p className="text-sm text-ink-soft">{sel} มี self-loop (นับเป็น edge ออก 1 และเข้า 1) digraph มีได้ แต่ undirected graph ห้ามมี</p>}
        </dl>
      </div>
      <label className="mt-4 block text-sm font-semibold">ลองพิมพ์ path (คั่นด้วยเว้นวรรค)
        <input value={path} onChange={(e) => setPath(e.target.value)} autoComplete="off" className={`${num} mt-1 block w-full max-w-xs`} />
      </label>
      <p aria-live="polite" className="mt-2">
        {!p.length ? "พิมพ์ vertex อย่างน้อย 1 ตัว" : bad >= 0 ? `ไม่ใช่ path: ${bad === 0 || !g4.V.includes(p[bad]) ? `ไม่มี vertex ${p[bad]}` : `ไม่มี edge (${p[bad - 1]},${p[bad]})`}` : `เป็น path ยาว ${k} (นับจำนวน edge) · ${simple ? "เป็น simple path" : "ไม่ simple เพราะมี vertex ซ้ำ"}${k >= 1 && p[0] === p[k] ? " · เป็น cycle (v₀ = v_k และมีอย่างน้อย 1 edge)" : ""}`}
      </p>
    </div>
  );
}

const SAMPLES = { dig: { g: g10, pos: p10, name: "digraph หน้า 10 และ 12" }, und: { g: g11, pos: p11, name: "undirected หน้า 11 และ 13" } };

/** adjacency list กับ matrix ของกราฟเดียวกัน พร้อมนับหน่วยความจำ */
export function RepDemo() {
  const [which, setWhich] = useState<keyof typeof SAMPLES>("dig");
  const [mode, setMode] = useState<"list" | "matrix">("list");
  const [hot, setHot] = useState<string | null>(null);
  const { g, pos, name } = SAMPLES[which];
  const E = g.directed ? g.V.reduce((a, u) => a + g.adj[u].length, 0) : g.V.reduce((a, u) => a + g.adj[u].length, 0) / 2;
  const sum = g.V.reduce((a, u) => a + g.adj[u].length, 0);
  const n = g.V.length;
  return (
    <div className="card p-4">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(SAMPLES) as (keyof typeof SAMPLES)[]).map((k) => <button key={k} aria-pressed={which === k} onClick={() => { setWhich(k); setHot(null); }} className={pill(which === k)}>{SAMPLES[k].name}</button>)}
        <span className="mx-1 self-center text-ink-soft" aria-hidden>|</span>
        <button aria-pressed={mode === "list"} onClick={() => setMode("list")} className={pill(mode === "list")}>adjacency list</button>
        <button aria-pressed={mode === "matrix"} onClick={() => setMode("matrix")} className={pill(mode === "matrix")}>adjacency matrix</button>
      </div>
      <div className="mt-3 grid gap-4 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <GraphViz g={g} pos={pos} weighted={false} focus={hot ? [hot] : []} label={`กราฟ ${name}`} />
        <div className="min-w-0 overflow-x-auto" lang="en">
          {mode === "list" ? (
            <ul className="space-y-1 font-mono text-sm">{g.V.map((u) => (
              <li key={u} className="flex items-center gap-1" onMouseEnter={() => setHot(u)} onMouseLeave={() => setHot(null)}>
                <button onClick={() => setHot(hot === u ? null : u)} className={`grid h-8 w-8 place-items-center rounded border-[1.5px] font-bold ${hot === u ? "border-on-accent bg-accent text-on-accent" : "border-line bg-accent-soft"}`}>{u}</button>
                {g.adj[u].length ? g.adj[u].map(([v]) => <span key={v} className="flex items-center gap-1"><span aria-hidden>→</span><span className="grid h-8 min-w-8 place-items-center rounded border-[1.5px] border-line bg-card px-1">{v}</span></span>) : <span className="ml-1 text-ink-soft">ว่าง</span>}
              </li>))}
            </ul>
          ) : (
            <table className="border-collapse font-mono text-sm"><caption className="sr-only">adjacency matrix</caption>
              <thead><tr><td />{g.V.map((v) => <th key={v} scope="col" className="px-2 text-ink-soft">{v}</th>)}</tr></thead>
              <tbody>{g.V.map((u) => <tr key={u}><th scope="row" className="pr-2 text-ink-soft">{u}</th>{g.V.map((v) => <td key={v} className={`border border-faint px-2 py-1 text-center ${has(g, u, v) ? "bg-accent font-bold text-on-accent" : ""}`}>{has(g, u, v) ? 1 : 0}</td>)}</tr>)}</tbody>
            </table>
          )}
        </div>
      </div>
      <dl className="mt-3 grid gap-x-6 gap-y-1 text-base sm:grid-cols-2">
        <div className="flex gap-2"><dt className="text-ink-soft">|V|, |E|</dt><dd className="font-mono font-bold">{n}, {E}</dd></div>
        <div className="flex gap-2"><dt className="text-ink-soft">ผลรวมความยาวทุก list</dt><dd className="font-mono font-bold">{sum} = {g.directed ? "|E|" : "2|E|"}</dd></div>
        <div className="flex gap-2"><dt className="text-ink-soft">list ใช้</dt><dd className="font-mono font-bold">{n} หัว + {sum} node</dd></div>
        <div className="flex gap-2"><dt className="text-ink-soft">matrix ใช้</dt><dd className="font-mono font-bold">{n}×{n} = {n * n} ช่อง</dd></div>
      </dl>
    </div>
  );
}
