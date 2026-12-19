"use client";

import { useMemo, useState } from "react";
import { bellmanFord, bfs, components, dfs, dijkstra, graphOf, isDag, prim, reachesAll, scc, topoSort, transpose, type Graph, type GStep } from "@/lib/algorithms/graph";
import { graphCode, type GraphCodeName } from "@/lib/algorithms/graphCode";
import { presets, type Algo, type GraphPreset } from "@/lib/algorithms/graphPresets";
import { CodePlayer, Field, PlayerForm, type Chip } from "./CodePlayer";
import { Chips, circleLayout, GraphTable, GraphViz, type Col } from "./GraphViz";

export const ALGO_LABEL: Record<Algo, string> = { bfs: "BFS", dfs: "DFS", cc: "connected components", topo: "topological sort", scc: "strongly connected components", prim: "Prim", dijkstra: "Dijkstra", bf: "Bellman-Ford" };
const MAX_V = 9;
const DIRECTED: Record<Algo, boolean | "ask"> = { bfs: "ask", dfs: "ask", cc: false, topo: true, scc: true, prim: false, dijkstra: true, bf: true };
const NEEDS_W: Algo[] = ["prim", "dijkstra", "bf"];

type Run = GraphPreset & { name: string };

export function parseGraph(text: string, directed: boolean, weighted: boolean, allowNeg: boolean): { ok: true; g: Graph } | { ok: false; error: string } {
  const items = text.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);
  if (!items.length) return { ok: false, error: "ใส่ edge อย่างน้อย 1 เส้น เช่น A B 4" };
  const V: string[] = [];
  const edges: [string, string, number][] = [];
  const seen = new Set<string>();
  for (const it of items) {
    const p = it.split(/\s+/);
    const need = weighted ? 3 : 2;
    if (p.length !== need && !(p.length === 2 && !weighted) ) return { ok: false, error: `"${it}" ต้องเป็นรูป ${weighted ? "จุดเริ่ม จุดปลาย น้ำหนัก เช่น A B 4" : "จุดเริ่ม จุดปลาย เช่น A B"}` };
    const [u, v] = p;
    if (!/^[A-Za-z0-9]{1,3}$/.test(u) || !/^[A-Za-z0-9]{1,3}$/.test(v)) return { ok: false, error: `ชื่อ vertex ใช้ตัวอักษรหรือตัวเลขไม่เกิน 3 ตัว ("${it}")` };
    if (u === v) return { ok: false, error: `ไม่รองรับ edge วนกลับเข้าตัวเอง ("${it}")` };
    const w = weighted ? Number(p[2]) : 1;
    if (!Number.isInteger(w) || Math.abs(w) > 99) return { ok: false, error: `น้ำหนักต้องเป็นจำนวนเต็มไม่เกิน 99 ("${it}")` };
    if (w < 0 && !allowNeg) return { ok: false, error: "algorithm นี้ใช้กับ edge น้ำหนักติดลบไม่ได้ (Dijkstra, Prim ต้องไม่ติดลบ) ลอง Bellman-Ford" };
    const key = directed ? `${u}>${v}` : [u, v].sort().join("-");
    if (seen.has(key)) return { ok: false, error: `edge ${u}-${v} ซ้ำ` };
    seen.add(key);
    for (const x of [u, v]) if (!V.includes(x)) V.push(x);
    edges.push([u, v, w]);
  }
  if (V.length > MAX_V) return { ok: false, error: `ใส่ได้ไม่เกิน ${MAX_V} vertex` };
  return { ok: true, g: graphOf(V, edges, directed) };
}

function build(algo: Algo, r: Run): GStep[] {
  const o = r.order;
  switch (algo) {
    case "bfs": return bfs(r.g, o);
    case "dfs": return dfs(r.g, o);
    case "cc": return components(r.g, o);
    case "topo": return topoSort(r.g, o);
    case "scc": return scc(r.g, o);
    case "prim": return prim(r.g, (o ?? r.g.V)[0]);
    case "dijkstra": return dijkstra(r.g, (o ?? r.g.V)[0]);
    case "bf": return bellmanFord(r.g, (o ?? r.g.V)[0], r.edges);
  }
}

const chips: Record<string, Chip> = { done: { label: "เสร็จ", icon: "✓", tone: "ok" }, other: { label: "ทำงาน", icon: "•" } };
const cols: Record<Algo, Col[]> = { bfs: ["color", "d", "pred"], dfs: ["color", "df", "pred"], cc: ["color", "df", "comp"], topo: ["color", "df", "pred"], scc: ["color", "df", "comp"], prim: ["key", "pred"], dijkstra: ["d", "pred"], bf: ["d", "pred"] };

/** edge ของตัวอย่างตามลำดับ adjacency list (กราฟไม่มีทิศเขียนเส้นละครั้ง) */
export function edgesText(p: GraphPreset): string {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const u of p.g.V) for (const [v, w] of p.g.adj[u]) {
    const key = p.g.directed ? `${u}>${v}` : [u, v].sort().join("-");
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(p.weighted ? `${u} ${v} ${w}` : `${u} ${v}`);
  }
  return out.join(", ");
}

export function GraphPlayer({ id, algo, defaultPreset = 0 }: { id: string; algo: Algo; defaultPreset?: number }) {
  const list = presets[algo];
  const [run, setRun] = useState<Run>({ ...list[defaultPreset], name: list[defaultPreset].label });
  const [text, setText] = useState(edgesText(list[defaultPreset]));
  const [src, setSrc] = useState(list[defaultPreset].order?.[0] ?? "");
  const [dir, setDir] = useState(list[defaultPreset].g.directed);
  const [preset, setPreset] = useState(defaultPreset);
  const [error, setError] = useState<string | null>(null);
  const [k, setK] = useState(0);
  const steps = useMemo(() => build(algo, run), [algo, run]);
  const last = steps.length - 1;
  const i = Math.min(k, last);
  const step = steps[i];
  const g = step.state.transposed ? transpose(run.g) : run.g;
  const code = graphCode[step.code as GraphCodeName];
  const info = step.state.info;
  const treeEdges: [string, string][] = algo === "prim" ? step.state.tree : run.g.V.filter((v) => info[v].pred).map((v) => [info[v].pred!, v]);
  const sub = (v: string): string => {
    const x = info[v];
    if (algo === "prim") return x.key === null ? "∞" : String(x.key);
    if (algo === "dijkstra" || algo === "bf" || algo === "bfs") return x.d === null ? "∞" : String(x.d);
    return x.d === null ? "" : `${x.d}/${x.f ?? ""}`;
  };
  const counters: [string, string | number][] = [];
  if ("time" in step.vars) counters.push(["time", step.vars.time]);
  if ("numCC" in step.vars) counters.push(["numCC", step.vars.numCC]);
  if ("weight" in step.vars) counters.push(["น้ำหนักรวม", step.vars.weight]);
  if ("i" in step.vars && algo === "bf") counters.push(["รอบ", step.vars.i]);
  if (!counters.length) counters.push(["step", `${i + 1}/${steps.length}`]);
  const chip = i === last ? chips.done : chips.other;

  function start(r: Run, from: number) {
    setRun(r); setK(0); setError(null); setPreset(from);
    document.getElementById(id)?.scrollIntoView({ block: "start" });
  }
  function pick(j: number) {
    const p = list[j];
    setText(edgesText(p)); setSrc(p.order?.[0] ?? ""); setDir(p.g.directed);
    start({ ...p, name: p.label }, j);
  }
  function custom() {
    const cur = list[preset];
    // ไม่ได้แก้อะไร เล่นตัวอย่างเดิม (คงตำแหน่ง vertex ตามสไลด์)
    if (cur && text === edgesText(cur) && src === (cur.order?.[0] ?? "") && dir === cur.g.directed) return pick(preset);
    const d = DIRECTED[algo] === "ask" ? dir : (DIRECTED[algo] as boolean);
    const a = parseGraph(text, d, NEEDS_W.includes(algo), algo === "bf");
    if (!a.ok) { setError(a.error); return; }
    const s = src.trim();
    if (s && !a.g.V.includes(s)) { setError(`ไม่มี vertex ${s} ในกราฟ`); return; }
    if (algo === "topo" && !isDag(a.g)) { setError("กราฟนี้มี cycle topological sort ทำได้เฉพาะ dag ลองดู SCC แทนเพื่อหา cycle"); return; }
    if (algo === "prim" && !reachesAll(a.g, s || a.g.V[0])) { setError("Prim ต้องใช้กับกราฟที่ connected กราฟนี้มี vertex ที่ไปไม่ถึงจากจุดเริ่ม"); return; }
    const order = s ? [s, ...a.g.V.filter((v) => v !== s)] : a.g.V;
    start({ name: `กราฟของคุณ (${ALGO_LABEL[algo]})`, label: "", g: a.g, pos: circleLayout(a.g.V), order, weighted: NEEDS_W.includes(algo) }, -1);
  }
  const weighted = NEEDS_W.includes(algo);
  const input = (
    <PlayerForm id={id} onSubmit={custom} presets={list} preset={preset} onPick={pick}
      hint={<>edge คั่นด้วยจุลภาค แต่ละเส้นเป็น {weighted ? "จุดเริ่ม จุดปลาย น้ำหนัก" : "จุดเริ่ม จุดปลาย"} ไม่เกิน {MAX_V} vertex · ลำดับ edge ที่พิมพ์คือลำดับใน adjacency list ซึ่งมีผลกับ BFS และ DFS</>} error={error}>
      <Field label="edge" value={text} onChange={(e) => setText(e.target.value)} placeholder={weighted ? "เช่น A B 4, A C 2" : "เช่น A B, A C, B D"} aria-invalid={!!error} className="w-80" />
      <Field label="เริ่ม" value={src} onChange={(e) => setSrc(e.target.value)} placeholder="ตัวแรก" className="w-20" />
      {DIRECTED[algo] === "ask" && <label className="flex min-h-11 items-center gap-2 font-display font-semibold"><input type="checkbox" checked={dir} onChange={(e) => setDir(e.target.checked)} className="size-5 accent-[var(--green-text)]" />มีทิศทาง</label>}
    </PlayerForm>
  );

  const vars = Object.entries(step.vars).map(([n, v]) => `${n} = ${v}`).join(", ");
  const adjText = g.V.map((v) => `${v}: ${g.adj[v].map(([x, w]) => (weighted ? `(${x},${w})` : x)).join(" ") || "-"}`);
  return (
    <CodePlayer id={id} label={`ตัวเล่น ${ALGO_LABEL[algo]}`} code={[...code]} stacked codeName={step.code} line={step.line} explain={step.explain} total={steps.length} k={k} setK={setK} chip={chip} counters={counters} input={input}
      vars={<p className="mt-1 font-mono text-xs text-ink-soft" lang="en">{vars}</p>}>
      <p className="mb-2 text-sm text-ink-soft">{run.name}{step.state.transposed && " (กำลังทำงานบน G^T)"}</p>
      <div className="grid gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-3">
          <GraphViz g={g} pos={run.pos} state={step.state} focus={step.focus} weighted={run.weighted} treeEdges={treeEdges} showInfo={(v) => sub(v)} label={`กราฟ ${g.V.join(" ")} ${g.directed ? "มีทิศทาง" : "ไม่มีทิศทาง"}`} />
          <details className="text-sm"><summary className="min-h-9 cursor-pointer font-semibold">adjacency list</summary><pre lang="en" className="mt-1 font-mono text-xs leading-6">{adjText.join("\n")}</pre></details>
        </div>
        <div className="min-w-0 space-y-3">
          <GraphTable g={g} state={step.state} cols={cols[algo]} focus={step.focus} compHead={algo === "scc" ? "SCC" : "comp"} />
          {algo === "bfs" && <Chips label="Q" items={step.state.queue} />}
          {(algo === "prim" || algo === "dijkstra") && <Chips label="Q" items={step.state.queue} empty="ว่าง" />}
          {(algo === "dijkstra") && <Chips label="S" items={step.state.S} />}
          {algo === "topo" && <Chips label="list" items={step.state.list} />}
        </div>
      </div>
    </CodePlayer>
  );
}
