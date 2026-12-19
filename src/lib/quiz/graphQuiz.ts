import { arcs, bellmanFord, bfs, components, dfs, dijkstra, graphOf, prim, scc, topoSort, type Graph } from "../algorithms/graph";
import { graphCode } from "../algorithms/graphCode";
import { rng, shuffle } from "./rng";

// โจทย์ทุกข้อคำนวณจากเอนจินใน graph.ts ที่ทดสอบกับตัวอย่างสไลด์และเทียบวิธีที่เขียนแยกแล้ว
// Graph ไม่มีการบ้าน ข้อแนวข้อสอบอ้างกราฟจากข้อสอบปลายภาค 2/2558 และ 2/2559 (อ่านเฉพาะตัวข้อสอบพิมพ์ ไม่ใช้ลายมือเฉลย)

export const GRAPH_KINDS = ["degree", "adj-sum", "bfs-order", "dfs-time", "topo-valid", "cc-count", "scc-count", "order-lines", "do-prim", "do-dijkstra", "do-bf", "exam-prim", "exam-bf", "exam-dijkstra", "exam-topo"] as const;
export type GKind = (typeof GRAPH_KINDS)[number];

interface Base { id: string; skill: string }
export interface Shown { V: string[]; edges: [string, string, number][]; directed: boolean; weighted: boolean; adj: string[] }
export interface Choice extends Base { kind: "degree" | "adj-sum" | "bfs-order" | "dfs-time" | "topo-valid" | "cc-count" | "scc-count" | "exam-topo"; source?: string; prompt: string; shown?: Shown; options: string[]; answer: number; whys: string[] }
export interface Part { prompt: string; options: string[]; answer: number; whys: string[] }
export interface DoIt extends Base { kind: "do-prim" | "do-dijkstra" | "do-bf" | "exam-prim" | "exam-bf" | "exam-dijkstra"; source?: string; prompt: string; shown: Shown; parts: Part[] }
export interface OrderLines extends Base { kind: "order-lines"; fn: "BFS-Visit" | "MST-Prim" | "Dijkstra-Algorithm"; shuffled: string[]; sorted: string[] }
export type Question = Choice | DoIt | OrderLines;
export type Answer = { value: number } | { lines: string[] };
export interface Result { ok: boolean; why: string }

const same = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y);
interface Opt { text: string; why: string }
const pick = <T,>(r: () => number, a: readonly T[]) => a[Math.floor(r() * a.length)];
const int = (r: () => number, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const letters = (n: number) => Array.from({ length: n }, (_, i) => String.fromCharCode(65 + i));
const last = <T,>(a: T[]) => a[a.length - 1];

function mk(r: () => number, ans: Opt, wrongs: Opt[]) {
  const seen = new Set([ans.text]);
  const ws: Opt[] = [];
  for (const w of shuffle(r, wrongs)) { if (!seen.has(w.text)) { seen.add(w.text); ws.push(w); } if (ws.length === 3) break; }
  if (ws.length < 3) throw new Error("ตัวเลือกไม่พอ");
  const all = shuffle(r, [ans, ...ws]);
  return { options: all.map((o) => o.text), answer: all.indexOf(ans), whys: all.map((o) => `${o === ans ? "ถูก" : "ไม่ใช่"} ${o.why}`) };
}
const numOpts = (r: () => number, ans: number, label: (v: number) => string, why: (v: number) => string, ansWhy: string, extra: [number, string][] = [], lo = 0) =>
  mk(r, { text: label(ans), why: ansWhy }, [...extra.filter(([v]) => v >= lo && v !== ans).map(([v, w]) => ({ text: label(v), why: w })), ...[ans + 1, ans - 1, ans + 2, ans - 2, ans + 3].filter((v) => v >= lo && v !== ans && !extra.some(([e]) => e === v)).map((v) => ({ text: label(v), why: why(v) }))]);

// ---------- สร้างกราฟสุ่ม ----------
interface RG { g: Graph; edges: [string, string, number][] }
function rgraph(r: () => number, n: number, o: { directed: boolean; w?: "none" | "pos" | "distinct" | "neg"; connected?: boolean; extra?: number }): RG {
  const V = letters(n);
  const key = (u: string, v: string) => (o.directed ? `${u}>${v}` : [u, v].sort().join("-"));
  const seen = new Set<string>();
  const pairs: [string, string][] = [];
  const add = (u: string, v: string) => { if (u !== v && !seen.has(key(u, v))) { seen.add(key(u, v)); pairs.push([u, v]); } };
  if (o.connected) for (let i = 1; i < n; i++) { const p = V[int(r, 0, i - 1)]; if (o.directed) add(p, V[i]); else add(p, V[i]); }
  for (let t = 0; t < (o.extra ?? 3) * 6 && pairs.length < (o.connected ? n - 1 : 0) + (o.extra ?? 3); t++) add(pick(r, V), pick(r, V));
  const mode = o.w ?? "none";
  const ws = mode === "distinct" ? shuffle(r, Array.from({ length: pairs.length }, (_, i) => i + 1)) : [];
  const h = Object.fromEntries(V.map((v) => [v, int(r, 0, 6)]));
  const edges = pairs.map(([u, v], i): [string, string, number] => [u, v, mode === "none" ? 1 : mode === "pos" ? int(r, 1, 9) : mode === "distinct" ? ws[i] : int(r, 1, 6) + h[u] - h[v]]);
  return { g: graphOf(V, shuffle(r, edges), o.directed), edges };
}
function shown(g: Graph, weighted: boolean): Shown {
  const seen = new Set<string>();
  const edges: [string, string, number][] = [];
  for (const [u, v, w] of arcs(g)) { const k = g.directed ? `${u}>${v}` : [u, v].sort().join("-"); if (!seen.has(k)) { seen.add(k); edges.push([u, v, w]); } }
  return { V: g.V, edges, directed: g.directed, weighted, adj: g.V.map((u) => `${u}: ${g.adj[u].map(([v, w]) => (weighted ? `(${v},${w})` : v)).join(" ") || "-"}`) };
}
const fixed = (V: string[], adj: Record<string, [string, number][]>, directed: boolean): Graph => ({ V, adj: Object.fromEntries(V.map((v) => [v, adj[v] ?? []])), directed });

// ข้อสอบปลายภาค 2/2558 ข้อ 4 (undirected, source A)
const EX_PRIM = fixed(letters(7), { A: [["C", 2], ["D", 5]], B: [["E", 6], ["F", 10]], C: [["A", 2], ["D", 4], ["F", 12], ["G", 8]], D: [["A", 5], ["C", 4], ["E", 7], ["G", 6]], E: [["B", 6], ["D", 7], ["F", 15], ["G", 14]], F: [["B", 10], ["C", 12], ["E", 15], ["G", 1]], G: [["C", 8], ["D", 6], ["E", 14], ["F", 1]] }, false);
// 2/2558 ข้อ 5 (directed, source A)
const EX_BF = fixed(letters(5), { A: [["B", 3], ["D", 2]], B: [["C", 1]], C: [["E", 1]], D: [["B", -2], ["E", 1]], E: [] }, true);
// 2/2558 ข้อ 6 (undirected, source A)
const EX_DIJ = fixed(letters(5), { A: [["D", 5], ["C", 2]], B: [["E", 3], ["D", 2], ["C", 10]], C: [["E", 9], ["D", 4], ["B", 10], ["A", 2]], D: [["C", 4], ["B", 2], ["A", 5]], E: [["C", 9], ["B", 3]] }, false);
// 2/2559 ข้อ 6 (dag)
const EX_TOPO = fixed(["1", "2", "3", "4", "5", "6", "7"], { 1: [["2", 1], ["3", 1], ["5", 1]], 2: [["4", 1], ["5", 1]], 3: [["5", 1], ["6", 1]], 4: [["5", 1], ["7", 1]], 5: [["7", 1]], 6: [["5", 1], ["7", 1]], 7: [] }, true);

/** นับ topological order ทั้งหมดด้วยการไล่เลือก vertex ที่ไม่มี edge เข้าจาก vertex ที่ยังไม่ถูกเลือก (เขียนแยกจากเอนจิน) */
export function countTopo(g: Graph): number {
  const left = new Set(g.V);
  const rec = (): number => {
    if (!left.size) return 1;
    let c = 0;
    for (const v of [...left]) if (![...left].some((u) => u !== v && g.adj[u].some(([x]) => x === v))) { left.delete(v); c += rec(); left.add(v); }
    return c;
  };
  return rec();
}

const seq = (a: string[]) => a.join(" ");
const edgeText = (u: string, v: string, w: number, weighted = true) => `(${u}, ${v})${weighted ? ` น้ำหนัก ${w}` : ""}`;
const wOf = (g: Graph, u: string, v: string) => g.adj[u].find(([x]) => x === v)![1];

// ---------- ข้อย่อยของ Prim: edge อันดับที่ k ที่ถูกเพิ่มเข้า MST ----------
function primParts(r: () => number, g: Graph, root: string, ks: number[], weight = true): Part[] {
  const steps = prim(g, root);
  const tree = last(steps).state.tree;
  const allEdges = shown(g, true).edges;
  const parts: Part[] = ks.map((k) => {
    const S = new Set([root, ...tree.slice(0, k - 1).map(([, v]) => v)]);
    const [pu, pv] = tree[k - 1];
    const ans = edgeText(pu, pv, wOf(g, pu, pv));
    const crossing = allEdges.filter(([a, b]) => S.has(a) !== S.has(b));
    const lightest = Math.min(...crossing.map((e) => e[2]));
    const wrongs: Opt[] = allEdges.filter(([a, b]) => !((a === pu && b === pv) || (a === pv && b === pu))).map(([a, b, w]) => {
      const x = S.has(a) ? [a, b] : [b, a];
      return S.has(a) !== S.has(b)
        ? { text: edgeText(x[0], x[1], w), why: `edge นี้ข้าม cut ได้ แต่ไม่ใช่เส้นเบาสุด (มีเส้นน้ำหนัก ${lightest} กว่า)` }
        : { text: edgeText(a, b, w), why: `ปลายทั้งสองอยู่ฝั่งเดียวกัน (${S.has(a) ? "อยู่ใน S ทั้งคู่" : "อยู่นอก S ทั้งคู่"}) จึงไม่ข้าม cut` };
    });
    return { prompt: `Prim เพิ่ม edge เส้นที่ ${k} เข้า MST คือเส้นไหน (S ตอนนั้นคือ {${[...S].join(", ")}})`, ...mk(r, { text: ans, why: `เป็น light edge ของ cut ที่ S = {${[...S].join(", ")}} น้ำหนัก ${lightest} คือเบาสุดที่ข้ามได้` }, wrongs) };
  });
  if (weight) {
    const total = last(steps).vars.weight as number;
    const lightestN = [...allEdges].sort((a, b) => a[2] - b[2]).slice(0, g.V.length - 1).reduce((a, e) => a + e[2], 0);
    parts.push({ prompt: "น้ำหนักรวมของ MST ที่ได้", ...numOpts(r, total, String, (v) => `${v} ไม่ตรง ผลรวมน้ำหนักของ edge ใน MST คือ ${total}`, `รวมน้ำหนักของ ${g.V.length - 1} edge ที่ Prim เลือกได้ ${total}`, lightestN !== total ? [[lightestN, `${lightestN} คือผลรวมของ ${g.V.length - 1} edge เบาสุดทั้งกราฟ ซึ่งอาจเกิด cycle ต้องเลือกตามกฎ cut ของ Prim`]] : [], 1) });
  }
  return parts;
}

// ---------- ข้อย่อยของ Dijkstra: vertex ที่ถูก extractMin ลำดับที่ k ----------
function dijParts(r: () => number, g: Graph, s: string, ks: number[], extra: Part[] = []): Part[] {
  const steps = dijkstra(g, s);
  const whiles = steps.filter((x) => x.code === "Dijkstra-Algorithm" && x.line === 7);
  const parts: Part[] = ks.map((k) => {
    const st = whiles[k - 1].state;
    const u = st.queue[0];
    const dd = (v: string) => st.info[v].d;
    const wrongs: Opt[] = g.V.filter((v) => v !== u).map((v) => (st.S.includes(v)
      ? { text: v, why: `${v} ถูกเอาออกจาก Q ไปแล้ว (อยู่ใน S) จะถูก extractMin ซ้ำไม่ได้` }
      : { text: v, why: `d[${v}] = ${dd(v) ?? "∞"} ${dd(v) === null ? "ยังเป็น ∞" : `มากกว่า d[${u}] = ${dd(u)}`} extractMin เลือกตัวที่ d น้อยสุดใน Q` }));
    return { prompt: `vertex ลำดับที่ ${k} ที่ถูก extractMin ออกจาก Q คือตัวไหน (นับ ${s} เป็นลำดับที่ 1)`, ...mk(r, { text: u, why: `ตอนนั้น Q มี ${st.queue.map((v) => `${v}(${dd(v) ?? "∞"})`).join(" ")} ตัวที่ d น้อยสุดคือ ${u}` }, wrongs) };
  });
  return [...parts, ...extra];
}

export function makeQuestion(kind: GKind, seed: number): Question {
  const r = rng(seed);
  const id = `${kind}:${seed}`;
  switch (kind) {
    case "degree": {
      const { g } = rgraph(r, int(r, 5, 6), { directed: true, extra: int(r, 6, 9) });
      const v = pick(r, g.V);
      const out = g.adj[v].length, inn = g.V.filter((u) => g.adj[u].some(([x]) => x === v)).length;
      const askOut = r() < 0.5;
      const ans = askOut ? out : inn, other = askOut ? inn : out;
      const m = numOpts(r, ans, String, (x) => `${x} ไม่ตรง ${askOut ? `edge ที่ออกจาก ${v} คือ ${g.adj[v].map(([x2]) => `(${v},${x2})`).join(" ") || "ไม่มี"}` : `edge ที่เข้า ${v} คือ ${g.V.filter((u) => g.adj[u].some(([x2]) => x2 === v)).map((u) => `(${u},${v})`).join(" ") || "ไม่มี"}`}`, askOut ? `นับ edge ที่ออกจาก ${v}: ${g.adj[v].map(([x]) => `(${v},${x})`).join(" ") || "ไม่มี"}` : `นับ edge ที่เข้า ${v}: ${g.V.filter((u) => g.adj[u].some(([x]) => x === v)).map((u) => `(${u},${v})`).join(" ") || "ไม่มี"}`, [[other, `${other} คือ ${askOut ? "in-degree" : "out-degree"} ของ ${v} ซึ่งเป็นอีกค่าหนึ่ง`], [out + inn, `${out + inn} คือ out-degree บวก in-degree ไม่ใช่ที่ถาม`]]);
      return { kind, id, skill: "graph-concepts", source: "นิยาม degree หน้า 6", prompt: `digraph นี้ ${v} มี ${askOut ? "out-degree" : "in-degree"} เท่าไร`, shown: shown(g, false), ...m };
    }
    case "adj-sum": {
      const directed = r() < 0.5;
      const m0 = int(r, 4, 12), n = int(r, 4, 7);
      const ans = directed ? m0 : 2 * m0;
      const m = numOpts(r, ans, String, (x) => `${x} ไม่ตรง ${directed ? "digraph แต่ละ edge ลง list ของจุดเริ่มต้นเพียง list เดียว ผลรวมจึงเท่ากับ |E|" : "undirected แต่ละ edge ลงสอง list ผลรวมจึงเท่ากับ 2|E|"}`, directed ? `digraph แต่ละ edge อยู่ใน list ของจุดเริ่มต้นหนึ่ง list ผลรวม = |E| = ${m0}` : `undirected แต่ละ edge อยู่ในสอง list ผลรวม = 2|E| = ${ans}`, [[directed ? 2 * m0 : m0, directed ? "2|E| เป็นของ undirected graph" : "|E| เป็นของ digraph"], [n * n, `${n * n} = |V|² คือขนาดของ adjacency matrix ไม่ใช่ผลรวมความยาว list`], [n + m0, `${n + m0} = |V| + |E| คือขนาดหน่วยความจำของ list โดยประมาณ ไม่ใช่ผลรวมความยาว`]], 1);
      return { kind, id, skill: "graph-concepts", source: "สไลด์หน้า 11", prompt: `${directed ? "digraph" : "undirected graph"} ที่มี |V| = ${n} และ |E| = ${m0} ผลรวมความยาวของ adjacency list ทุกช่องเป็นเท่าไร`, ...m };
    }
    case "bfs-order": {
      const { g } = rgraph(r, int(r, 5, 6), { directed: false, connected: true, extra: int(r, 2, 4) });
      const s = pick(r, g.V);
      const o = [s, ...g.V.filter((v) => v !== s)];
      const run = bfs(g, o);
      const ans = run.filter((x) => x.code === "BFS-Visit" && x.line === 7).map((x) => x.state.cur!);
      const d = last(dfs(g, o)).state.info;
      const dfsOrd = [...g.V].sort((a, b) => d[a].d! - d[b].d!);
      const rev: Graph = { ...g, adj: Object.fromEntries(g.V.map((v) => [v, [...g.adj[v]].reverse()])) };
      const revOrd = bfs(rev, o).filter((x) => x.code === "BFS-Visit" && x.line === 7).map((x) => x.state.cur!);
      const stack: string[] = [], seen = new Set([s]), stOrd: string[] = [];
      stack.push(s);
      while (stack.length) { const u = stack.pop()!; stOrd.push(u); for (const [v] of g.adj[u]) if (!seen.has(v)) { seen.add(v); stack.push(v); } }
      const swap = (a: string[], i: number) => { const b = [...a]; [b[i], b[i + 1]] = [b[i + 1], b[i]]; return b; };
      const cand: Opt[] = [
        { text: seq(dfsOrd), why: "นี่คือลำดับที่ DFS discover (ลงลึกก่อน) ไม่ใช่ BFS ที่ไล่ทีละชั้น" },
        { text: seq(revOrd), why: "นี่คือผลของ BFS ที่ไล่เพื่อนบ้านจากท้ายรายการ ข้อนี้ต้องไล่ตามลำดับที่ adjacency list พิมพ์ไว้" },
        { text: seq([s, ...g.V.filter((v) => v !== s)]), why: "เรียงตามตัวอักษรหลัง source ไม่ใช่ลำดับที่ BFS เจอ ต้องดูตามรายการเพื่อนบ้านและ queue" },
        { text: seq(stOrd), why: "นี่คือลำดับเมื่อเอาออกจากท้าย (stack) ไม่ใช่หัว queue" },
        ...[0, 1, 2, 3].filter((i) => i + 1 < ans.length).map((i) => ({ text: seq(swap(ans, i)), why: `สลับตำแหน่งที่ ${i + 1} กับ ${i + 2} ของลำดับที่ถูก ไม่ตรงกับ queue` })),
      ];
      return { kind, id, skill: "graph-traverse", source: "ใช้ BFS-Visit หน้า 33 (ไล่เพื่อนบ้านตามลำดับใน list)", prompt: `BFS จาก source ${s} ใน undirected graph นี้ ลำดับที่ vertex ถูกเอาออกจาก queue (remove) เป็นอย่างไร`, shown: shown(g, false), ...mk(r, { text: seq(ans), why: `queue เริ่มที่ ${s} แล้วใส่เพื่อนบ้านที่ยัง white ตามลำดับใน list ได้ลำดับ ${seq(ans)}` }, cand) };
    }
    case "dfs-time": {
      const { g } = rgraph(r, int(r, 5, 6), { directed: true, extra: int(r, 6, 9) });
      const info = last(dfs(g)).state.info;
      const v = pick(r, g.V);
      const askF = r() < 0.5;
      const ans = askF ? info[v].f! : info[v].d!, other = askF ? info[v].d! : info[v].f!;
      const m = numOpts(r, ans, String, (x) => `${x} ไม่ตรง ไล่ DFS ตามลำดับ main loop และ adjacency list แล้ว ${askF ? "f" : "d"}[${v}] = ${ans}`, `ไล่ DFS(G) (main loop ไล่ ${g.V.join(" ")}) ได้ d[${v}]/f[${v}] = ${info[v].d}/${info[v].f}`, [[other, `${other} คือ ${askF ? "d" : "f"}[${v}] ซึ่งเป็นค่าอีกตัว`]], 1);
      return { kind, id, skill: "graph-traverse", source: "ใช้ DFS หน้า 38 (time เริ่ม 0 เพิ่มตอน discover และ finish)", prompt: `เรียก DFS(G) บน digraph นี้ โดย main loop ไล่ vertex ตามลำดับ ${g.V.join(", ")} และไล่เพื่อนบ้านตามลำดับใน list ค่า ${askF ? "f" : "d"}[${v}] เท่าไร`, shown: shown(g, false), ...m };
    }
    case "topo-valid": {
      const n = int(r, 5, 6);
      const V = letters(n);
      const hid = shuffle(r, V);
      const edges: [string, string, number][] = [];
      do { edges.length = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (r() < 0.4) edges.push([hid[i], hid[j], 1]); } while (edges.length < n);
      const g = graphOf(V, shuffle(r, edges), true);
      const ans = last(topoSort(g)).state.list;
      const wrongs: Opt[] = [];
      for (let t = 0; t < 300 && wrongs.length < 8; t++) {
        const p = shuffle(r, V);
        const bad = edges.find(([u, v]) => p.indexOf(u) > p.indexOf(v));
        if (bad && !wrongs.some((w) => w.text === seq(p))) wrongs.push({ text: seq(p), why: `${bad[1]} อยู่ก่อน ${bad[0]} แต่มี edge (${bad[0]}, ${bad[1]}) ซึ่ง ${bad[0]} ต้องมาก่อน ${bad[1]}` });
      }
      return { kind, id, skill: "graph-topo-scc", source: "นิยาม topological sort หน้า 60", prompt: "ข้อใดเป็น topological order ของ dag นี้", shown: shown(g, false), ...mk(r, { text: seq(ans), why: "ทุก edge (u, v) มี u อยู่ก่อน v ในลำดับนี้ (ได้จาก DFS แล้วใส่ vertex ที่ finish หน้า list)" }, wrongs) };
    }
    case "cc-count": {
      const n = int(r, 6, 8);
      const { g } = rgraph(r, n, { directed: false, extra: int(r, 2, n - 2) });
      const f = last(components(g));
      const groups: Record<number, string[]> = {};
      g.V.forEach((v) => (groups[f.state.comp[v]] ??= []).push(v));
      const desc = Object.values(groups).map((x) => `{${x.join(",")}}`).join(" ");
      const ans = f.vars.numCC as number;
      const m = numOpts(r, ans, String, (x) => `${x} ไม่ตรง ไล่ DFS แล้วเจอ component ${ans} ชุด คือ ${desc}`, `ได้ ${ans} component: ${desc} (vertex ที่ไม่มี edge ก็นับเป็น component ของตัวเอง)`, [[n, `${n} คือจำนวน vertex จะเป็นค่านี้ก็ต่อเมื่อไม่มี edge เลย`]], 1);
      return { kind, id, skill: "graph-topo-scc", source: "ใช้ isConnected หน้า 57", prompt: "undirected graph นี้มีกี่ connected component", shown: shown(g, false), ...m };
    }
    case "scc-count": {
      const n = int(r, 6, 7);
      const { g } = rgraph(r, n, { directed: true, extra: int(r, n, n + 3) });
      const f = last(scc(g));
      const ans = new Set(g.V.map((v) => f.state.comp[v])).size;
      const und = graphOf(g.V, arcs(g), false);
      const weak = last(components(und)).vars.numCC as number;
      const m = numOpts(r, ans, String, (x) => `${x} ไม่ตรง ใช้อัลกอริทึมหน้า 71 ได้ SCC ${ans} ชุด`, `DFS(G) แล้ว DFS(G^T) ตาม f ลดลงได้ ${ans} ต้นไม้ แต่ละต้นคือ SCC หนึ่งชุด`, [[weak, `${weak} คือจำนวน component ถ้าไม่สนทิศทาง แต่ SCC ต้องไปถึงกันได้ทั้งสองทิศทาง จึงมักมากกว่า`], [n, `${n} คือจำนวน vertex จะเป็นค่านี้ก็ต่อเมื่อไม่มี cycle เลย`]], 1);
      return { kind, id, skill: "graph-topo-scc", source: "ใช้ SCC หน้า 71", prompt: "digraph นี้มีกี่ strongly connected component", shown: shown(g, false), ...m };
    }
    case "order-lines": {
      const fn = pick(r, ["BFS-Visit", "MST-Prim", "Dijkstra-Algorithm"] as const);
      const sorted = graphCode[fn].slice(1) as unknown as string[];
      let shuffled = shuffle(r, sorted);
      for (let t = 0; t < 20 && same(shuffled, sorted); t++) shuffled = shuffle(r, sorted);
      return { kind, id, skill: "graph-code", fn, shuffled, sorted };
    }
    case "do-prim": {
      const { g } = rgraph(r, int(r, 5, 6), { directed: false, connected: true, w: "distinct", extra: int(r, 2, 4) });
      return { kind, id, skill: "graph-mst", source: "ใช้ MST-Prim หน้า 92 (ทุก edge น้ำหนักไม่ซ้ำ จึงไม่มีกรณีเสมอ)", prompt: "รัน Prim บนกราฟนี้โดยมี A เป็น root", shown: shown(g, true), parts: primParts(r, g, "A", [1, 2, 3]) };
    }
    case "do-dijkstra": {
      const directed = r() < 0.5;
      let g: Graph;
      for (let t = 0; ; t++) {
        g = rgraph(r, int(r, 5, 6), { directed, connected: true, w: "pos", extra: int(r, 3, 5) }).g;
        const wh = dijkstra(g, "A").filter((x) => x.code === "Dijkstra-Algorithm" && x.line === 7);
        // extractMin ลำดับที่ 2 และ 3 ต้องมีตัวที่ d น้อยสุดเพียงตัวเดียว ไม่งั้นข้อนี้กำกวม
        if ([1, 2].every((i) => { const st = wh[i].state; return st.queue.length < 2 || st.info[st.queue[0]].d! < st.info[st.queue[1]].d!; }) || t > 200) break;
      }
      const fin = last(dijkstra(g, "A")).state.info;
      const target = g.V.filter((v) => v !== "A").sort((a, b) => fin[b].d! - fin[a].d!)[0];
      const dT = fin[target].d!;
      const parts = dijParts(r, g, "A", [2, 3], [{ prompt: `ค่า d[${target}] สุดท้ายเมื่อ Dijkstra จบ`, ...numOpts(r, dT, String, (x) => `${x} ไม่ตรง ${target} ถูกเอาออกจาก Q ด้วย d = ${dT}`, `shortest path จาก A ไป ${target} มีน้ำหนัก ${dT}`, [], 1) }]);
      return { kind, id, skill: "graph-shortest", source: "ใช้ Dijkstra-Algorithm หน้า 101 (ผลลัพธ์ d ใน Q เรียงตาม d และถ้า d เท่ากันเลือกตัวที่อยู่ก่อนในตัวอักษร)", prompt: `รัน Dijkstra บน${directed ? " digraph" : " undirected graph"}นี้โดยมี A เป็น source`, shown: shown(g, true), parts };
    }
    case "do-bf": {
      const n = 5;
      let { g, edges } = rgraph(r, n, { directed: true, connected: true, w: "neg", extra: int(r, 3, 4) });
      const hasNegCycle = r() < 0.35;
      if (hasNegCycle) {
        const [b, c] = shuffle(r, g.V.slice(1)).slice(0, 2);
        const base = edges.filter(([u, v]) => !((u === b && v === c) || (u === c && v === b)));
        edges = [...base, [b, c, 2], [c, b, -3]];
        g = graphOf(g.V, edges, true);
      }
      const run = bellmanFord(g, "A");
      const passD = (p: number) => run.find((x) => x.code === "Bellman-Ford-Algorithm" && x.line === 5 && x.vars.i === p + 1)!.state.info;
      const target = pick(r, g.V.slice(1));
      const dv = (p: number) => passD(p)[target].d;
      const lab = (x: number | null) => (x === null ? "∞" : String(x));
      const part = (p: number): Part => {
        const ans = dv(p), prev = dv(p - 1);
        const cand = [ans, prev, ...[1, -1, 2, -2].map((t) => (ans ?? 0) + t), null].filter((x, i, a) => a.indexOf(x) === i);
        return { prompt: `หลังรอบที่ ${p} (ผ่านทุก edge ตามลำดับที่แสดงหนึ่งรอบ) d[${target}] เท่าไร`, ...mk(r, { text: lab(ans), why: `ไล่ทุก edge ตามลำดับรอบที่ ${p} แล้ว d[${target}] = ${lab(ans)}` }, cand.filter((x) => x !== ans).map((x) => ({ text: lab(x), why: x === prev && p > 1 ? `${lab(x)} คือค่าหลังรอบก่อน แต่รอบที่ ${p} ทำให้ค่านี้เปลี่ยน` : x === null ? `${target} ถูกค้นพบแล้วในรอบ ${p} จึงไม่ใช่ ∞` : `${lab(x)} ไม่ตรงกับการไล่ edge ตามลำดับ` })) ) };
      };
      const res = last(run).vars.result as string;
      const resPart: Part = { prompt: "เมื่อ Bellman-Ford จบ จะคืนค่าอะไร", ...mk(r, res === "true" ? { text: "true", why: "ไม่มี edge ที่ลดได้อีกหลังครบ |V| − 1 รอบ แปลว่าไม่มี negative cycle ที่ไปถึงได้จาก source" } : { text: "false", why: "หลังครบ |V| − 1 รอบยังมี edge ที่ลดได้อีก แปลว่ามี negative cycle ที่ไปถึงได้จาก source" }, [
        res === "true" ? { text: "false", why: "ถ้ามี edge ที่ลดได้อีกหลังรอบสุดท้ายถึงจะคืน false กราฟนี้ไม่มี negative cycle (มีแค่ edge ติดลบ)" } : { text: "true", why: "ยังมี edge ที่ลดได้อีก (cycle ของ edge ติดลบรวมแล้วติดลบ) จึงคืน false" },
        { text: "ต้องรันอีกรอบจึงจะรู้", why: "Bellman-Ford ตัดสินได้เมื่อทำครบ |V| − 1 รอบแล้วตรวจ edge อีกรอบ ไม่ต้องรันเพิ่ม" },
        { text: "คืนระยะ d ของทุก vertex เสมอ", why: "คืนค่า boolean (true/false) ส่วน d กับ pred เป็นผลที่เก็บในตาราง" },
        { text: "คืน false เสมอเมื่อมี edge ติดลบ", why: "มี edge ติดลบได้ ตราบใดที่ไม่มี cycle ที่น้ำหนักรวมติดลบ" },
      ]) };
      return { kind, id, skill: "graph-shortest", source: "ใช้ Bellman-Ford หน้า 109 (ไล่ edge ตามลำดับ list ของ A ถึง E)", prompt: "รัน Bellman-Ford บน digraph นี้โดยมี A เป็น source", shown: shown(g, true), parts: [part(1), part(2), resPart] };
    }
    case "exam-prim": {
      const root = EX_PRIM.V[seed % 7];
      return { kind, id, skill: "graph-mst", source: `แนวข้อสอบปลายภาค 2/2558 ข้อ 4 (ข้อสอบจริงใช้ source A${root === "A" ? " ตรงกับข้อนี้" : " ข้อนี้เปลี่ยนเป็น " + root})`, prompt: `undirected graph ที่ให้ด้วย adjacency list นี้ รัน Prim's Algorithm โดยมี ${root} เป็น source`, shown: shown(EX_PRIM, true), parts: primParts(r, EX_PRIM, root, [1, 3, 6]) };
    }
    case "exam-bf": {
      const run = bellmanFord(EX_BF, "A");
      const d = (p: number, v: string) => run.find((x) => x.code === "Bellman-Ford-Algorithm" && x.line === 5 && x.vars.i === p + 1)!.state.info[v].d!;
      const lab = (x: number) => String(x);
      const pp = (p: number, v: string, wr: [number, string][]): Part => ({ prompt: `หลังรอบที่ ${p} (ไล่ edge ตามลำดับใน adjacency list ของ A ถึง E) d[${v}] เท่าไร`, ...mk(r, { text: lab(d(p, v)), why: `ไล่ทุก edge รอบที่ ${p} แล้ว d[${v}] = ${d(p, v)}` }, wr.map(([x, why]) => ({ text: lab(x), why }))) });
      const topo = countTopo(EX_BF);
      const parts: Part[] = [
        pp(1, "C", [[3, "3 คือ d[B] ระหว่างรอบ (หลัง A→B) ไม่ใช่ d[C]"], [0, "0 คือ d[B] หลังรอบที่ 1 ไม่ใช่ d[C]"], [1, "1 คือ d[C] หลังรอบที่ 2 ตอนนั้น B ลดเหลือ 0 แล้ว"], [5, "5 คือ d[E] ระหว่างรอบแรก ไม่ใช่ d[C]"]]),
        pp(2, "E", [[3, "3 คือ d[E] หลังรอบที่ 1 รอบที่ 2 ลดได้อีก"], [5, "5 คือ d[E] ระหว่างรอบแรก ก่อน D→E ลดเหลือ 3"], [1, "ไป E ผ่าน D ได้ 2 + 1 = 3 และผ่าน B, C ได้ 0 + 1 + 1 = 2 ไม่มีทางเหลือ 1"], [4, "ค่านี้มากกว่า d[E] หลังรอบที่ 1 แล้ว (3)"]]),
        { prompt: "G มี topological sort ที่เป็นไปได้ทั้งหมดกี่แบบ", ...numOpts(r, topo, String, (x) => `${x} ไม่ตรง ไล่ลำดับที่ edge ทุกเส้นไปข้างหน้าแล้วได้ ${topo} แบบ`, `D ต้องมาก่อน B และ E, B ก่อน C, C ก่อน E ทั้งหมดอยู่หลัง A จึงเหลือลำดับ ${topo} แบบ`, [[2, "ตรวจอีกที: B ต้องรอ D และ A เสมอ ไม่มีทางสลับ B กับ D"]], 1) },
        { prompt: "Reduced graph ของ G กับ G เป็น graph เดียวกันหรือไม่ ทราบได้อย่างไร", ...mk(r, { text: "เป็นกราฟเดียวกัน เพราะ G เป็น dag ทุก SCC จึงมี vertex เดียว", why: "G ไม่มี cycle (topological order มีได้) ทุก vertex เป็น SCC ของตัวเอง การหด SCC เป็น vertex จึงไม่เปลี่ยนกราฟ" }, [
          { text: "ไม่ใช่ เพราะ reduced graph มี vertex น้อยกว่าเสมอ", why: "reduced graph มี vertex เท่าจำนวน SCC ถ้าทุก SCC มี vertex เดียวก็เท่าเดิม" },
          { text: "ไม่ใช่ เพราะ reduced graph ไม่มี edge", why: "reduced graph ยังเก็บ edge ระหว่าง SCC ไว้ (เป็น dag)" },
          { text: "บอกไม่ได้ ต้องรัน DFS สองรอบก่อน", why: "ดูได้จากโครงสร้าง: G เป็น dag จึงทุก SCC มี vertex เดียว" },
        ]) },
      ];
      return { kind, id, skill: "graph-shortest", source: "แนวข้อสอบปลายภาค 2/2558 ข้อ 5 (ข้อสอบไม่ระบุลำดับ edge ในแต่ละรอบ ข้อนี้กำหนดให้ไล่ตาม adjacency list)", prompt: "digraph G จาก adjacency list นี้ source คือ A ทำ Bellman-Ford ต่อไปนี้", shown: shown(EX_BF, true), parts };
    }
    case "exam-dijkstra": {
      const fin = last(dijkstra(EX_DIJ, "A")).state.info;
      const parts = dijParts(r, EX_DIJ, "A", [2, 3, 4], [{ prompt: "pred[E] เมื่อ Dijkstra จบคือ vertex ไหน (คือ vertex ก่อน E บน shortest path จาก A)", ...mk(r, { text: fin.E.pred!, why: `d[E] = ${fin.E.d} = d[${fin.E.pred}] (${fin[fin.E.pred!].d}) + ${wOf(EX_DIJ, fin.E.pred!, "E")} (น้ำหนัก edge ไป E)` }, EX_DIJ.V.filter((v) => v !== fin.E.pred && v !== "E").map((v) => ({ text: v, why: `${v} ไม่ได้ให้ d[E] ที่น้อยสุด เส้นทางที่ดีสุดไป E ผ่าน ${fin.E.pred}` })).concat([{ text: "E", why: "E เป็น pred ของตัวเองไม่ได้" }])) }]);
      return { kind, id, skill: "graph-shortest", source: "แนวข้อสอบปลายภาค 2/2558 ข้อ 6", prompt: "undirected graph G จาก adjacency list นี้ รัน Dijkstra's Algorithm จาก Vertex A (Q เรียงตาม d เสมอกันเลือกตัวที่อยู่ก่อน)", shown: shown(EX_DIJ, true), parts };
    }
    case "exam-topo": {
      const ans = countTopo(EX_TOPO);
      const m = numOpts(r, ans, String, (x) => `${x} ไม่ตรง ไล่เลือก vertex ที่ไม่มี edge เข้าจาก vertex ที่ยังเหลือทีละตัวได้ ${ans} แบบ`, `ไล่เลือก vertex ทีละตัวที่ไม่มี edge เข้าจากตัวที่ยังเหลือ นับทุกทางได้ ${ans} แบบ`, [[7, "7 คือจำนวน vertex ไม่ใช่จำนวนลำดับ"], [1, "มี vertex ที่สลับตำแหน่งได้ เช่น 2 กับ 3 ไม่มี edge ระหว่างกัน จึงมีมากกว่าหนึ่งแบบ"]], 1);
      return { kind, id, skill: "graph-exam", source: "แนวข้อสอบปลายภาค 2/2559 ข้อ 6 (ข้อสอบถามหา topological sort ทั้งหมด ข้อนี้ถามจำนวน)", prompt: "directed graph G จาก adjacency list นี้ มี topological sort ที่เป็นไปได้ทั้งหมดกี่แบบ", shown: shown(EX_TOPO, false), ...m };
    }
  }
}

export function check(q: Question, a: Answer): Result {
  if (q.kind === "order-lines") {
    const lines = "lines" in a ? a.lines : [];
    const ok = same(lines.map((l) => l.trim()), q.sorted.map((l) => l.trim()));
    const i = lines.findIndex((l, x) => l.trim() !== q.sorted[x].trim());
    return { ok, why: ok ? "เรียงถูก" : `ลำดับที่ ${i + 1} ควรเป็น "${q.sorted[i].trim()}" แต่ใส่ "${(lines[i] ?? "").trim()}"` };
  }
  if ("parts" in q) return { ok: false, why: "ตอบทีละส่วน ใช้ checkPart" };
  const v = "value" in a ? a.value : -1;
  return { ok: v === q.answer, why: q.whys[v] ?? "" };
}
export function checkPart(q: DoIt, i: number, v: number): Result {
  const p = q.parts[i];
  return { ok: v === p.answer, why: p.whys[v] || (v === p.answer ? "ถูก" : "ไม่ใช่") };
}

export const SKILL_KINDS: Record<string, GKind[]> = {
  "graph-concepts": ["degree", "adj-sum"], "graph-traverse": ["bfs-order", "dfs-time"], "graph-topo-scc": ["topo-valid", "cc-count", "scc-count"], "graph-code": ["order-lines"],
  "graph-mst": ["do-prim", "exam-prim"], "graph-shortest": ["do-dijkstra", "do-bf", "exam-bf", "exam-dijkstra"], "graph-exam": ["exam-topo"],
};
export const SKILL_LABEL: Record<string, string> = {
  "graph-concepts": "คำศัพท์และการเก็บกราฟ", "graph-traverse": "BFS และ DFS", "graph-topo-scc": "component, topological sort และ SCC", "graph-code": "ลำดับขั้นตอนของโค้ด",
  "graph-mst": "Prim และ MST", "graph-shortest": "Dijkstra และ Bellman-Ford", "graph-exam": "โจทย์แนวข้อสอบ",
};
