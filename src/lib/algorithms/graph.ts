import type { Step } from "./step";

// ---------- โครงกราฟ (adjacency list ลำดับตามที่ป้อน) ----------
export type Adj = Record<string, [string, number][]>;
export interface Graph {
  V: string[];
  adj: Adj;
  directed: boolean;
}

export function fromAdj(V: string[], adj: Record<string, [string, number][]>, directed: boolean): Graph {
  const a: Adj = {};
  for (const v of V) a[v] = (adj[v] ?? []).map(([x, w]) => [x, w]);
  return { V: [...V], adj: a, directed };
}

// สร้างจากรายการ edge ตามลำดับ: undirected ใส่ทั้งสองฝั่งต่อท้ายรายการ
export function graphOf(V: string[], edges: [string, string, number][], directed: boolean): Graph {
  const adj: Adj = Object.fromEntries(V.map((v) => [v, [] as [string, number][]]));
  for (const [u, v, w] of edges) {
    adj[u].push([v, w]);
    if (!directed) adj[v].push([u, w]);
  }
  return { V: [...V], adj, directed };
}

// G^T หน้า 69: เดิน u ตามลำดับ V แล้วใส่ u ที่หัวรายการของ v (ตรงกับรูปที่สไลด์วาด)
export function transpose(g: Graph): Graph {
  const adj: Adj = Object.fromEntries(g.V.map((v) => [v, [] as [string, number][]]));
  for (const u of g.V) for (const [v, w] of g.adj[u]) adj[v].unshift([u, w]);
  return { V: [...g.V], adj, directed: true };
}

export function arcs(g: Graph): [string, string, number][] {
  return g.V.flatMap((u) => g.adj[u].map(([v, w]) => [u, v, w] as [string, string, number]));
}

// ---------- state ที่ทุกอัลกอริทึมใช้ร่วมกัน (key ครบทุก step) ----------
export type Color = "white" | "gray" | "black";
export interface VInfo {
  color: Color;
  d: number | null; // null = ∞ (BFS/Dijkstra/Bellman-Ford) หรือยังไม่ถึง (DFS)
  f: number | null;
  pred: string | null;
  key: number | null; // Prim: null = ∞
}
export interface GState {
  info: Record<string, VInfo>;
  queue: string[]; // BFS: queue, Prim/Dijkstra: Q เรียงตาม key/d น้อยไปมาก
  S: string[];
  list: string[]; // Topological: linked list
  comp: Record<string, number>; // เลข component
  tree: [string, string][]; // Prim: edge ที่เลือกตามลำดับ
  cur: string | null;
  edge: [string, string] | null; // edge ที่กำลังพิจารณา
  transposed: boolean; // SCC: กำลังทำงานบน G^T
}
export type GStep = Step<GState>;

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const fresh = (g: Graph): GState => ({
  info: Object.fromEntries(g.V.map((v) => [v, { color: "white", d: null, f: null, pred: null, key: null } as VInfo])),
  queue: [], S: [], list: [], comp: {}, tree: [], cur: null, edge: null, transposed: false,
});
const resetInfo = (st: GState) => {
  for (const v of Object.keys(st.info)) st.info[v] = { color: "white", d: null, f: null, pred: null, key: null };
};

type Vars = Record<string, string | number>;
function recorder(st: GState, getVars: () => Vars = () => ({})) {
  const steps: GStep[] = [];
  const push = (code: string, line: number, depth: number, focus: (string | number)[], explain: string, extra: Vars = {}) =>
    steps.push({ code, line, depth, state: clone(st), vars: { ...getVars(), ...extra }, focus: [...focus], explain });
  return { steps, push };
}
const ord = (g: Graph, order?: string[]) => {
  const o = order ?? g.V;
  if (o.length !== g.V.length || new Set(o).size !== g.V.length || o.some((v) => !g.V.includes(v))) throw new Error("order ต้องมีทุก vertex ครั้งเดียว");
  return o;
};

// ---------- BFS (หน้า 33) ----------
export function bfs(g: Graph, order?: string[]): GStep[] {
  const st = fresh(g);
  const { steps, push } = recorder(st);
  const o = ord(g, order);
  push("BFS", 0, 0, [], "เริ่ม BFS ทั้งกราฟ");
  push("BFS", 1, 0, g.V, "ตั้งทุก vertex เป็น white, d = ∞, pred = null");
  for (const u of o) {
    push("BFS", 5, 0, [u], `main loop: ดู ${u}`);
    push("BFS", 6, 0, [u], st.info[u].color === "white" ? `${u} ยัง white จึงเริ่ม BFS-Visit` : `${u} ถูกเยี่ยมแล้ว ข้าม`);
    if (st.info[u].color !== "white") continue;
    push("BFS", 7, 0, [u], `เรียก BFS-Visit(${u})`);
    const s = u;
    st.info[s].color = "gray"; push("BFS-Visit", 1, 1, [s], `${s} เป็น source ทาสีเทา`);
    st.info[s].d = 0; push("BFS-Visit", 2, 1, [s], `d[${s}] = 0`);
    st.info[s].pred = null; push("BFS-Visit", 3, 1, [s], `pred[${s}] = null`);
    st.queue = []; push("BFS-Visit", 4, 1, [s], "สร้าง queue ว่าง");
    st.queue = [s]; push("BFS-Visit", 5, 1, [s], `ใส่ ${s} เข้า queue`);
    for (;;) {
      push("BFS-Visit", 6, 1, st.queue, st.queue.length ? "queue ยังไม่ว่าง ทำต่อ" : "queue ว่างแล้ว จบ BFS-Visit");
      if (!st.queue.length) break;
      const x = st.queue.shift()!;
      st.cur = x; push("BFS-Visit", 7, 1, [x], `เอา ${x} ออกจากหัว queue`);
      for (const [v] of g.adj[x]) {
        st.edge = [x, v]; push("BFS-Visit", 8, 1, [x, v], `ดูเพื่อนบ้าน ${v} ของ ${x}`);
        const white = st.info[v].color === "white";
        push("BFS-Visit", 9, 1, [v], white ? `${v} เป็น white` : `${v} ไม่ใช่ white ข้าม`);
        if (!white) continue;
        st.info[v].color = "gray"; push("BFS-Visit", 10, 1, [v], `${v} เป็นสีเทา`);
        st.info[v].d = st.info[x].d! + 1; push("BFS-Visit", 11, 1, [v], `d[${v}] = d[${x}] + 1 = ${st.info[v].d}`);
        st.info[v].pred = x; push("BFS-Visit", 12, 1, [v], `pred[${v}] = ${x}`);
        st.queue.push(v); push("BFS-Visit", 13, 1, [v], `ใส่ ${v} ท้าย queue`);
      }
      st.edge = null;
      st.info[x].color = "black"; push("BFS-Visit", 14, 1, [x], `${x} ดูเพื่อนบ้านครบแล้ว ทาสีดำ`);
      st.cur = null;
    }
  }
  return steps;
}

// ---------- DFS แกนกลาง ใช้ร่วมกับ components / topological / SCC ----------
interface Main { code: string; loop: number; test: number; call: number; count?: number }
interface Ctx {
  g: Graph; st: GState; push: ReturnType<typeof recorder>["push"]; time: number;
  onFinish?: (v: string) => void; onDiscover?: (v: string) => void;
}
function visit(c: Ctx, u: string, depth: number) {
  const { st, push } = c;
  const I = st.info;
  I[u].color = "gray"; push("DFS-Visit", 1, depth, [u], `${u} ทาสีเทา`);
  c.time++; push("DFS-Visit", 2, depth, [u], `time = ${c.time}`);
  I[u].d = c.time; c.onDiscover?.(u); push("DFS-Visit", 3, depth, [u], `d[${u}] = ${c.time}`);
  for (const [v] of c.g.adj[u]) {
    st.edge = [u, v]; push("DFS-Visit", 4, depth, [u, v], `ดูเพื่อนบ้าน ${v} ของ ${u}`);
    const white = I[v].color === "white";
    push("DFS-Visit", 5, depth, [v], white ? `${v} เป็น white เข้าไปลึกต่อ` : `${v} เป็น ${I[v].color === "gray" ? "gray (ยังไม่เสร็จ)" : "black (เสร็จแล้ว)"} ข้าม`);
    if (!white) continue;
    I[v].pred = u; push("DFS-Visit", 6, depth, [v], `pred[${v}] = ${u}`);
    push("DFS-Visit", 7, depth, [v], `เรียก DFS-Visit(${v})`);
    visit(c, v, depth + 1);
    st.edge = null;
  }
  st.edge = null;
  I[u].color = "black"; push("DFS-Visit", 8, depth, [u], `${u} ดูเพื่อนบ้านครบแล้ว ทาสีดำ`);
  c.time++; push("DFS-Visit", 9, depth, [u], `time = ${c.time}`);
  I[u].f = c.time; c.onFinish?.(u); push("DFS-Visit", 10, depth, [u], `f[${u}] = ${c.time}`);
}
function mainLoop(c: Ctx, order: string[], m: Main, depth: number, beforeCall?: (u: string) => void) {
  for (const u of order) {
    c.push(m.code, m.loop, depth, [u], `main loop: ดู ${u}`);
    const white = c.st.info[u].color === "white";
    c.push(m.code, m.test, depth, [u], white ? `${u} ยัง white จึงเริ่มต้นต้นไม้ใหม่` : `${u} ถูกเยี่ยมแล้ว ข้าม`);
    if (!white) continue;
    beforeCall?.(u);
    if (m.count !== undefined) c.push(m.code, m.count, depth, [u], "numCC เพิ่มอีก 1");
    c.push(m.code, m.call, depth, [u], `เรียก DFS-Visit(${u})`);
    visit(c, u, depth + 1);
  }
}
function ctxFor(g: Graph, getVars?: (c: Ctx) => Vars) {
  const st = fresh(g);
  const c = {} as Ctx;
  const r = recorder(st, () => (getVars ? getVars(c) : { time: c.time }));
  Object.assign(c, { g, st, push: r.push, time: 0 });
  return { c, steps: r.steps };
}

export function dfs(g: Graph, order?: string[]): GStep[] {
  const o = ord(g, order);
  const { c, steps } = ctxFor(g);
  c.push("DFS", 0, 0, [], "เริ่ม DFS ทั้งกราฟ");
  c.push("DFS", 1, 0, g.V, "ตั้งทุก vertex เป็น white, pred = null");
  c.push("DFS", 4, 0, [], "time = 0");
  mainLoop(c, o, { code: "DFS", loop: 5, test: 6, call: 7 }, 0);
  return steps;
}

// ---------- connected components (หน้า 57) ----------
export function components(g: Graph, order?: string[]): GStep[] {
  const o = ord(g, order);
  let numCC = 0;
  const { c, steps } = ctxFor(g, (cc) => ({ time: cc.time, numCC }));
  c.onDiscover = (v) => { c.st.comp[v] = numCC; };
  const P = (line: number, f: (string | number)[], e: string, x: Vars = {}) => c.push("isConnected", line, 0, f, e, x);
  P(0, [], "เริ่มนับ connected component");
  P(1, g.V, "ตั้งทุก vertex เป็น white, pred = null");
  P(4, [], "time = 0");
  P(5, [], "numCC = 0");
  mainLoop(c, o, { code: "isConnected", loop: 6, test: 7, call: 9, count: 8 }, 0, () => { numCC++; });
  P(10, [], `numCC = ${numCC} ${numCC === 1 ? "เท่ากับ 1" : "ไม่เท่ากับ 1"}`);
  const ok = numCC === 1;
  P(ok ? 11 : 13, [], ok ? "กราฟ connected" : "กราฟไม่ connected", { result: ok ? "true" : "false" });
  return steps;
}

// ---------- Topological sort (หน้า 61) ----------
export function topoSort(g: Graph, order?: string[]): GStep[] {
  const o = ord(g, order);
  const { c, steps } = ctxFor(g);
  c.onFinish = (v) => { c.st.list.unshift(v); };
  c.push("Topological-Sort", 0, 0, [], "เริ่ม Topological-Sort");
  c.push("Topological-Sort", 1, 0, [], "เรียก DFS(G) เพื่อหา f[v]");
  c.push("DFS", 1, 1, g.V, "ตั้งทุก vertex เป็น white, pred = null");
  c.push("DFS", 4, 1, [], "time = 0");
  mainLoop(c, o, { code: "DFS", loop: 5, test: 6, call: 7 }, 1);
  c.push("Topological-Sort", 3, 0, c.st.list, `คืน list: ${c.st.list.join(" → ")} (vertex ที่เสร็จทีหลังอยู่หน้า)`);
  return steps;
}

// ---------- SCC (หน้า 71) ----------
export function scc(g: Graph, order?: string[]): GStep[] {
  const o = ord(g, order);
  const { c, steps } = ctxFor(g);
  const P = (line: number, f: (string | number)[], e: string) => c.push("Strongly-Connected-Components", line, 0, f, e);
  P(0, [], "เริ่มหา strongly connected components");
  P(1, [], "เรียก DFS(G) เพื่อหา f[u]");
  c.push("DFS", 1, 1, g.V, "ตั้งทุก vertex เป็น white, pred = null");
  c.push("DFS", 4, 1, [], "time = 0");
  mainLoop(c, o, { code: "DFS", loop: 5, test: 6, call: 7 }, 1);
  P(2, [], "คำนวณ G^T (กลับทิศทุก edge)");
  const gt = transpose(g);
  const byF = [...g.V].sort((a, b) => c.st.info[b].f! - c.st.info[a].f!);
  c.g = gt; c.st.transposed = true; c.time = 0; resetInfo(c.st);
  P(3, byF, `เรียก DFS(G^T) โดยไล่ vertex ตาม f ลดลง: ${byF.join(", ")}`);
  c.push("DFS", 1, 1, g.V, "ตั้งทุก vertex เป็น white, pred = null");
  c.push("DFS", 4, 1, [], "time = 0");
  let n = 0;
  c.onDiscover = (v) => { c.st.comp[v] = n; };
  mainLoop(c, byF, { code: "DFS", loop: 5, test: 6, call: 7 }, 1, () => { n++; });
  P(4, g.V, `ต้นไม้แต่ละต้นของ DFS(G^T) คือ SCC หนึ่งชุด รวม ${n} ชุด`);
  return steps;
}

// ---------- Priority queue: เรียงตาม (ค่า, ลำดับใน V) ----------
const sortQ = (g: Graph, st: GState, members: string[], val: (v: string) => number | null) =>
  [...members].sort((a, b) => {
    const x = val(a) ?? Infinity, y = val(b) ?? Infinity;
    return x === y ? g.V.indexOf(a) - g.V.indexOf(b) : x - y;
  });

// ---------- Prim (หน้า 92) ----------
export function prim(g: Graph, r: string): GStep[] {
  const st = fresh(g);
  let weight = 0;
  const { steps, push } = recorder(st, () => ({ weight }));
  const P = (line: number, f: (string | number)[], e: string) => push("MST-Prim", line, 0, f, e);
  const Q = new Set(g.V);
  const sync = () => {
    st.queue = sortQ(g, st, [...Q], (v) => st.info[v].key);
    st.S = g.V.filter((v) => !Q.has(v));
  };
  P(0, [r], `เริ่ม Prim จาก root ${r}`);
  P(2, g.V, "key ของทุก vertex = ∞");
  st.info[r].key = 0; P(3, [r], `key[${r}] = 0`);
  P(4, [r], `pred[${r}] = null`);
  sync(); P(5, g.V, "ใส่ทุก vertex เข้า Q");
  for (;;) {
    P(6, st.queue, Q.size ? "Q ยังไม่ว่าง ทำต่อ" : "Q ว่างแล้ว จบ ได้ MST");
    if (!Q.size) break;
    const u = st.queue[0];
    Q.delete(u); st.cur = u; sync();
    if (st.info[u].pred !== null) { st.tree.push([st.info[u].pred!, u]); weight += st.info[u].key!; }
    P(7, [u], `extractMin ได้ ${u} (key = ${st.info[u].key})${st.info[u].pred ? ` เพิ่ม edge (${st.info[u].pred}, ${u}) เข้า MST` : ""}`);
    for (const [v, w] of g.adj[u]) {
      st.edge = [u, v]; P(8, [u, v], `ดูเพื่อนบ้าน ${v} (w = ${w})`);
      const ok = Q.has(v) && w < (st.info[v].key ?? Infinity);
      P(9, [v], ok ? `${v} ยังอยู่ใน Q และ ${w} < key[${v}] จึงอัปเดต` : Q.has(v) ? `${w} ไม่น้อยกว่า key[${v}] ข้าม` : `${v} ออกจาก Q แล้ว ข้าม`);
      if (!ok) continue;
      st.info[v].pred = u; P(10, [v], `pred[${v}] = ${u}`);
      st.info[v].key = w; sync(); P(11, [v], `key[${v}] = ${w}`);
    }
    st.edge = null; st.cur = null;
  }
  return steps;
}

// ---------- Dijkstra (หน้า 101) ----------
export function dijkstra(g: Graph, s: string): GStep[] {
  const st = fresh(g);
  const { steps, push } = recorder(st);
  const P = (line: number, f: (string | number)[], e: string) => push("Dijkstra-Algorithm", line, 0, f, e);
  const Q = new Set(g.V);
  const sync = () => { st.queue = sortQ(g, st, [...Q], (v) => st.info[v].d); };
  P(0, [s], `เริ่ม Dijkstra จาก source ${s}`);
  P(2, g.V, "d ของทุก vertex = ∞ และ pred = null");
  st.info[s].d = 0; P(4, [s], `d[${s}] = 0`);
  P(5, [], "S = { }");
  sync(); P(6, g.V, "ใส่ทุก vertex เข้า Q");
  for (;;) {
    P(7, st.queue, Q.size ? "Q ยังไม่ว่าง ทำต่อ" : "Q ว่างแล้ว จบ");
    if (!Q.size) break;
    const u = st.queue[0];
    Q.delete(u); st.cur = u; st.S.push(u); sync();
    P(8, [u], `extractMin ได้ ${u} (d = ${st.info[u].d ?? "∞"})`);
    P(9, [u], `S = S ∪ {${u}}`);
    for (const [v, w] of g.adj[u]) {
      st.edge = [u, v]; P(10, [u, v], `ดูเพื่อนบ้าน ${v} (w = ${w})`);
      const du = st.info[u].d;
      const ok = du !== null && (st.info[v].d === null || st.info[v].d > du + w);
      P(11, [v], ok ? `d[${v}] = ${st.info[v].d ?? "∞"} > ${du} + ${w} จึงอัปเดต` : `d[${v}] ไม่มากกว่า d[${u}] + ${w} ข้าม`);
      if (!ok) continue;
      st.info[v].d = du! + w; sync(); P(12, [v], `d[${v}] = ${du} + ${w} = ${st.info[v].d}`);
      st.info[v].pred = u; P(13, [v], `pred[${v}] = ${u}`);
    }
    st.edge = null; st.cur = null;
  }
  return steps;
}

// ---------- Bellman-Ford (หน้า 109) ----------
// edges: ลำดับ edge ที่ใช้ในทุกรอบ (ลำดับมีผลต่อค่าที่เห็นในแต่ละรอบ แต่ผลสุดท้ายเท่ากัน)
export function bellmanFord(g: Graph, s: string, edges: [string, string, number][] = arcs(g)): GStep[] {
  const st = fresh(g);
  let i = 0;
  const { steps, push } = recorder(st, () => ({ i }));
  const P = (line: number, f: (string | number)[], e: string, x: Vars = {}) => push("Bellman-Ford-Algorithm", line, 0, f, e, x);
  const less = (u: string, v: string, w: number) => st.info[u].d !== null && (st.info[v].d === null || st.info[v].d! > st.info[u].d! + w);
  P(0, [s], `เริ่ม Bellman-Ford จาก source ${s}`);
  P(2, g.V, "d ของทุก vertex = ∞ และ pred = null");
  st.info[s].d = 0; P(4, [s], `d[${s}] = 0`);
  for (i = 1; i <= g.V.length - 1; i++) {
    P(5, [], `รอบที่ ${i} จาก ${g.V.length - 1}: ผ่านทุก edge หนึ่งรอบ`);
    for (const [u, v, w] of edges) {
      st.edge = [u, v]; P(6, [u, v], `edge (${u}, ${v}) น้ำหนัก ${w}`);
      const ok = less(u, v, w);
      P(7, [v], ok ? `d[${v}] = ${st.info[v].d ?? "∞"} > ${st.info[u].d} + ${w} จึงอัปเดต` : `d[${v}] ไม่มากกว่า d[${u}] + ${w} ข้าม`);
      if (!ok) continue;
      st.info[v].d = st.info[u].d! + w; P(8, [v], `d[${v}] = ${st.info[v].d}`);
      st.info[v].pred = u; P(9, [v], `pred[${v}] = ${u}`);
    }
    st.edge = null;
  }
  for (const [u, v, w] of edges) {
    st.edge = [u, v]; P(10, [u, v], `ตรวจ edge (${u}, ${v}) อีกรอบ`);
    const bad = less(u, v, w);
    P(11, [v], bad ? `ยังลดได้อีก แปลว่ามี negative cycle` : `ไม่มี edge ไหนลดได้`);
    if (bad) { st.edge = null; P(12, [v], "คืน false: มี negative cycle ที่ไปถึงได้จาก source", { result: "false" }); return steps; }
  }
  st.edge = null;
  P(13, [], "คืน true: ไม่มี negative cycle d คือ shortest path", { result: "true" });
  return steps;
}

/** กราฟไม่มี cycle หรือไม่ (Kahn) ใช้ตรวจก่อนทำ topological sort กับกราฟที่ผู้ใช้ใส่เอง */
export function isDag(g: Graph): boolean {
  const indeg = Object.fromEntries(g.V.map((v) => [v, 0]));
  for (const u of g.V) for (const [v] of g.adj[u]) indeg[v]++;
  const q = g.V.filter((v) => indeg[v] === 0);
  let n = 0;
  while (q.length) { const u = q.pop()!; n++; for (const [v] of g.adj[u]) if (--indeg[v] === 0) q.push(v); }
  return n === g.V.length;
}
/** undirected: ทุก vertex ไปถึงจาก s หรือไม่ */
export function reachesAll(g: Graph, s: string): boolean {
  const seen = new Set([s]);
  const q = [s];
  while (q.length) { const u = q.pop()!; for (const [v] of g.adj[u]) if (!seen.has(v)) { seen.add(v); q.push(v); } }
  return seen.size === g.V.length;
}
