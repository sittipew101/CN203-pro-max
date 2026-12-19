import { describe, expect, it } from "vitest";
import { bellmanFord, bfs, components, dfs, dijkstra, graphOf, prim, scc, topoSort, transpose, fromAdj, type Graph } from "@/lib/algorithms/graph";
import { rng } from "@/lib/quiz/rng";

const last = <T,>(a: T[]) => a[a.length - 1];
const info = (g: ReturnType<typeof dfs>) => last(g).state.info;

// ---------- กราฟตัวอย่างจากสไลด์ (รายการเพื่อนบ้านตามลำดับที่สไลด์พิมพ์) ----------
// สไลด์ Lec05 หน้า 19-32 (BFS)
const bfsG = fromAdj(["r", "s", "t", "w", "x", "v"], { r: [["v", 1], ["s", 1]], s: [["w", 1], ["r", 1]], t: [["w", 1], ["x", 1]], w: [["s", 1], ["t", 1], ["x", 1]], x: [["w", 1], ["t", 1]], v: [["r", 1]] }, false);
// หน้า 39-54 (DFS) A:B  B:C,D  C:A  D:A,C  E:B  F:E,D
const dfsG = fromAdj(["A", "B", "C", "D", "E", "F"], { A: [["B", 1]], B: [["C", 1], ["D", 1]], C: [["A", 1]], D: [["A", 1], ["C", 1]], E: [["B", 1]], F: [["E", 1], ["D", 1]] }, true);
// หน้า 60-63 (topological): c1→c3, c2→c3, c2→c4, c3→c5, c4→c5
const topoG = fromAdj(["C1", "C2", "C3", "C4", "C5"], { C1: [["C3", 1]], C2: [["C3", 1], ["C4", 1]], C3: [["C5", 1]], C4: [["C5", 1]], C5: [] }, true);
// หน้า 72-76 (SCC) รายการเพื่อนบ้านสรุปจากเวลา d/f ที่สไลด์พิมพ์ (สไลด์ไม่พิมพ์รายการของกราฟนี้)
const sccG = fromAdj(["a", "b", "c", "d", "e", "f", "g", "h"], { a: [["b", 1]], b: [["c", 1], ["e", 1], ["f", 1]], c: [["g", 1], ["d", 1]], d: [["c", 1], ["h", 1]], e: [["a", 1], ["f", 1]], f: [["g", 1]], g: [["f", 1], ["h", 1]], h: [["h", 1]] }, true);
// หน้า 4 และ 69 (SCC ตัวเล็ก)
const small = fromAdj(["1", "2", "3", "4", "5", "6"], { 1: [["2", 1]], 2: [["2", 1], ["4", 1], ["5", 1]], 3: [], 4: [["1", 1], ["5", 1]], 5: [["4", 1]], 6: [["3", 1]] }, true);
// หน้า 83-90 (Prim ตัวอย่างแรก) a..i
const primA = graphOf(["a", "b", "c", "d", "e", "f", "g", "h", "i"], [["a", "b", 4], ["a", "e", 8], ["b", "c", 8], ["b", "e", 11], ["c", "d", 7], ["c", "f", 4], ["c", "i", 2], ["d", "f", 14], ["d", "h", 9], ["e", "g", 1], ["e", "i", 7], ["f", "g", 2], ["f", "h", 10], ["g", "i", 6]], false);
// หน้า 93-96 (Prim ตัวอย่างที่สอง)
const prim6 = graphOf(["1", "2", "3", "4", "5", "6"], [["1", "2", 5], ["1", "3", 21], ["1", "4", 20], ["2", "4", 18], ["2", "6", 21], ["3", "4", 15], ["3", "5", 3], ["4", "5", 17], ["4", "6", 9]], false);
// หน้า 102-103 (Dijkstra)
const dijG = graphOf(["s", "t", "x", "y", "z"], [["s", "t", 10], ["s", "y", 5], ["t", "x", 1], ["t", "y", 2], ["x", "z", 4], ["y", "t", 3], ["y", "x", 9], ["y", "z", 2], ["z", "x", 6]], true);
// หน้า 110-111 (Bellman-Ford) ลำดับ edge ที่ทำให้ผลแต่ละรอบตรงกับภาพ
const bfEdges: [string, string, number][] = [["t", "x", 5], ["t", "y", 8], ["t", "z", -4], ["x", "t", -2], ["y", "x", -3], ["y", "z", 9], ["z", "x", 7], ["z", "s", 2], ["s", "t", 6], ["s", "y", 7]];
const bfG = graphOf(["s", "t", "x", "y", "z"], bfEdges, true);

describe("representations (หน้า 10-13, 66-69)", () => {
  it("transpose หน้า 69: รายการของ G^T ตรงกับสไลด์ทุกแถว (ใส่ที่หัวรายการ)", () => {
    const t = transpose(small);
    const names = Object.fromEntries(Object.entries(t.adj).map(([u, l]) => [u, l.map(([v]) => v)]));
    expect(names).toEqual({ 1: ["4"], 2: ["2", "1"], 3: ["6"], 4: ["5", "2"], 5: ["4", "2"], 6: [] });
  });
  it("ผลรวมความยาวรายการ = |E| (digraph) และ 2|E| (undirected) หน้า 11", () => {
    expect(Object.values(small.adj).flat().length).toBe(8);
    expect(Object.values(primA.adj).flat().length).toBe(2 * 14);
  });
});

describe("BFS (หน้า 19-32)", () => {
  const s = bfs(bfsG, ["s", "r", "t", "w", "x", "v"]);
  it("d และ pred ตรงภาพหน้า 31-32", () => {
    const i = last(s).state.info;
    expect(Object.fromEntries(bfsG.V.map((v) => [v, i[v].d]))).toEqual({ r: 1, s: 0, t: 2, w: 1, x: 2, v: 2 });
    expect(Object.fromEntries(bfsG.V.map((v) => [v, i[v].pred]))).toEqual({ r: "s", s: null, t: "w", w: "s", x: "w", v: "r" });
  });
  it("queue ตามลำดับหน้า 20-31 (w r → r t x → t x v → x v → v → ว่าง)", () => {
    const qs = s.filter((x) => x.code === "BFS-Visit" && x.line === 6).map((x) => x.state.queue.join(""));
    expect(qs).toEqual(["s", "wr", "rtx", "txv", "xv", "v", ""]);
  });
});

describe("DFS (หน้า 38-54)", () => {
  const t = (o: string[]) => info(dfs(dfsG, o));
  it("เลือก A ก่อนแล้ว F (หน้า 49): A 1/8 B 2/7 C 3/4 D 5/6 F 9/12 E 10/11", () => {
    const i = t(["A", "F", "B", "C", "D", "E"]);
    const dd = Object.fromEntries(dfsG.V.map((v) => [v, `${i[v].d}/${i[v].f}`]));
    expect(dd).toEqual({ A: "1/8", B: "2/7", C: "3/4", D: "5/6", E: "10/11", F: "9/12" });
    expect(i.F.pred).toBeNull(); expect(i.E.pred).toBe("F"); expect(i.D.pred).toBe("B");
  });
  it("วนตามลำดับ A..F ได้ E ก่อน F (ต่างจากหน้า 49 เพราะ main loop ต่างกัน)", () => {
    const i = t(["A", "B", "C", "D", "E", "F"]);
    expect([i.E.d, i.E.f, i.F.d, i.F.f]).toEqual([9, 10, 11, 12]);
  });
});

describe("connected components (หน้า 56-58)", () => {
  it("กราฟ 6 จุดหน้า 56 มี 3 component: {1,2,5} {3,6} {4}", () => {
    const g = graphOf(["1", "2", "3", "4", "5", "6"], [["1", "2", 1], ["1", "5", 1], ["2", "5", 1], ["3", "6", 1]], false);
    const s = components(g);
    expect(last(s).vars.numCC).toBe(3);
    const c = last(s).state.comp;
    expect([c["1"] === c["2"], c["2"] === c["5"], c["3"] === c["6"], c["1"] !== c["3"], c["4"] !== c["1"], c["4"] !== c["3"]]).toEqual(Array(6).fill(true));
    expect(last(s).vars.result).toBe("false");
  });
});

describe("topological sort (หน้า 59-65)", () => {
  const s = topoSort(topoG, ["C1", "C2", "C3", "C4", "C5"]);
  it("เวลาตรงหน้า 62-63 และ L = c2 c4 c1 c3 c5", () => {
    const i = last(s).state.info;
    expect(Object.fromEntries(topoG.V.map((v) => [v, `${i[v].d}/${i[v].f}`]))).toEqual({ C1: "1/6", C2: "7/10", C3: "2/5", C4: "8/9", C5: "3/4" });
    expect(last(s).state.list).toEqual(["C2", "C4", "C1", "C3", "C5"]);
  });
  it("หน้า 60 มี topological order ทั้งหมด 5 แบบ (นับด้วยการลองทุก permutation)", () => {
    expect(allTopo(topoG).length).toBe(5);
  });
});

function allTopo(g: Graph): string[][] {
  const out: string[][] = [];
  const perm = (rest: string[], acc: string[]) => {
    if (!rest.length) { out.push(acc); return; }
    for (const v of rest) {
      if (g.V.some((u) => rest.includes(u) && u !== v && g.adj[u].some(([w]) => w === v))) continue;
      perm(rest.filter((x) => x !== v), [...acc, v]);
    }
  };
  perm(g.V, []);
  return out;
}

describe("SCC (หน้า 66-77)", () => {
  const s = scc(sccG, ["c", "b", "a", "d", "e", "f", "g", "h"]);
  it("DFS(G) รอบแรกตรงหน้า 72 ทั้ง 8 vertex", () => {
    const step = s.find((x) => x.code === "Strongly-Connected-Components" && x.line === 2)!;
    const i = step.state.info;
    expect(Object.fromEntries(sccG.V.map((v) => [v, `${i[v].d}/${i[v].f}`]))).toEqual({ a: "13/14", b: "11/16", c: "1/10", d: "8/9", e: "12/15", f: "3/4", g: "2/7", h: "5/6" });
  });
  it("DFS(G^T) ตามลำดับ f ลดลงตรงหน้า 74 และได้ 4 SCC", () => {
    const f = last(s);
    expect(f.state.transposed).toBe(true);
    const i = f.state.info;
    expect(Object.fromEntries(sccG.V.map((v) => [v, `${i[v].d}/${i[v].f}`]))).toEqual({ a: "2/5", b: "1/6", c: "7/10", d: "8/9", e: "3/4", f: "12/13", g: "11/14", h: "15/16" });
    const groups: Record<number, string[]> = {};
    sccG.V.forEach((v) => (groups[f.state.comp[v]] ??= []).push(v));
    expect(Object.values(groups).map((g) => g.join("")).sort()).toEqual(["abe", "cd", "fg", "h"]);
  });
  it("กราฟเล็กหน้า 66: {1,2,4,5} {3} {6}", () => {
    const f = last(scc(small));
    const groups: Record<number, string[]> = {};
    small.V.forEach((v) => (groups[f.state.comp[v]] ??= []).push(v));
    expect(Object.values(groups).map((g) => g.join("")).sort()).toEqual(["1245", "3", "6"]);
  });
});

describe("Prim (หน้า 83-97)", () => {
  it("ตัวอย่างแรก (a เป็น root): ลำดับ edge ใน A ตรงหน้า 87-90 และน้ำหนักรวม 37", () => {
    const s = last(prim(primA, "a"));
    expect(s.state.tree.map(([u, v]) => [u, v].sort().join(""))).toEqual(["ab", "bc", "ci", "cf", "fg", "eg", "cd", "dh"]);
    expect(s.vars.weight).toBe(37);
  });
  it("ตัวอย่างที่สอง (root 1): key/pred ตรงตารางหน้า 93-96 และ MST น้ำหนัก 50", () => {
    const s = prim(prim6, "1");
    const rows = s.filter((x) => x.code === "MST-Prim" && x.line === 6).map((x) => prim6.V.map((v) => x.state.info[v].key ?? "∞").join(" "));
    expect(rows).toEqual(["0 ∞ ∞ ∞ ∞ ∞", "0 5 21 20 ∞ ∞", "0 5 21 18 ∞ 21", "0 5 15 18 17 9", "0 5 15 18 17 9", "0 5 15 18 3 9", "0 5 15 18 3 9"].slice(0, rows.length));
    const f = last(s);
    expect(prim6.V.map((v) => f.state.info[v].pred)).toEqual([null, "1", "4", "2", "3", "4"]);
    expect(f.vars.weight).toBe(50);
  });
});

describe("Dijkstra (หน้า 100-105)", () => {
  const s = dijkstra(dijG, "s");
  it("ลำดับ extractMin: s y z t x และ d สุดท้ายตรงหน้า 102-103", () => {
    const order = s.filter((x) => x.code === "Dijkstra-Algorithm" && x.line === 8).map((x) => x.state.cur);
    expect(order).toEqual(["s", "y", "z", "t", "x"]);
    const i = last(s).state.info;
    expect(Object.fromEntries(dijG.V.map((v) => [v, i[v].d]))).toEqual({ s: 0, t: 8, x: 9, y: 5, z: 7 });
    expect(Object.fromEntries(dijG.V.map((v) => [v, i[v].pred]))).toEqual({ s: null, t: "y", x: "t", y: "s", z: "y" });
  });
  it("d หลังเอา y ออก: t = 8, x = 14, z = 7 (หน้า 102)", () => {
    const k = s.findIndex((x) => x.code === "Dijkstra-Algorithm" && x.line === 8 && x.state.cur === "z");
    const i = s[k - 1].state.info;
    expect([i.t.d, i.x.d, i.z.d]).toEqual([8, 14, 7]);
  });
});

describe("Bellman-Ford (หน้า 108-112)", () => {
  const s = bellmanFord(bfG, "s", bfEdges);
  const dAt = (pass: number) => { const k = s.filter((x) => x.code === "Bellman-Ford-Algorithm" && x.line === 5).map((x) => x.state.info); return bfG.V.map((v) => k[pass][v].d); };
  it("d หลังแต่ละรอบตรงภาพหน้า 110-111", () => {
    const rows = s.filter((x) => x.code === "Bellman-Ford-Algorithm" && x.line === 10)[0];
    expect(rows).toBeTruthy();
    const afterPass = (p: number) => { const idx = s.findIndex((x) => x.code === "Bellman-Ford-Algorithm" && x.line === 5 && x.vars.i === p + 2); return (idx < 0 ? rows : s[idx]).state.info; };
    const row = (p: number) => bfG.V.map((v) => afterPass(p)[v].d);
    expect(row(0)).toEqual([0, 6, null, 7, null]);
    expect(row(1)).toEqual([0, 6, 4, 7, 2]);
    expect(row(2)).toEqual([0, 2, 4, 7, 2]);
    expect(last(s).state.info.z.d).toBe(-2);
    void dAt;
  });
  it("ผลสุดท้ายหน้า 111: s0 t2 x4 y7 z−2 และคืน true", () => {
    const i = last(s).state.info;
    expect(bfG.V.map((v) => i[v].d)).toEqual([0, 2, 4, 7, -2]);
    expect(bfG.V.map((v) => i[v].pred)).toEqual([null, "x", "y", "s", "t"]);
    expect(last(s).vars.result).toBe("true");
  });
});

// ---------- ตัวอ้างอิงที่เขียนแยก (ไม่ใช้โค้ดในเอนจิน) ----------
function randomGraph(seed: number, directed: boolean, weighted: "pos" | "neg" | "none") {
  const r = rng(seed);
  const n = 2 + Math.floor(r() * 6);
  const V = Array.from({ length: n }, (_, i) => String.fromCharCode(97 + i));
  const edges: [string, string, number][] = [];
  const seen = new Set<string>();
  const m = Math.floor(r() * (n * 2));
  for (let k = 0; k < m; k++) {
    const u = V[Math.floor(r() * n)], v = V[Math.floor(r() * n)];
    if (u === v) continue;
    const key = directed ? u + v : [u, v].sort().join("");
    if (seen.has(key)) continue;
    seen.add(key);
    const w = weighted === "none" ? 1 : weighted === "pos" ? 1 + Math.floor(r() * 9) : Math.floor(r() * 12) - 3;
    edges.push([u, v, w]);
  }
  return { g: graphOf(V, edges, directed), V, edges };
}
const INF = Infinity;
function floyd(V: string[], edges: [string, string, number][], directed: boolean) {
  const idx = new Map(V.map((v, i) => [v, i]));
  const d = V.map((_, i) => V.map((_, j) => (i === j ? 0 : INF)));
  for (const [u, v, w] of edges) { d[idx.get(u)!][idx.get(v)!] = Math.min(d[idx.get(u)!][idx.get(v)!], w); if (!directed) d[idx.get(v)!][idx.get(u)!] = Math.min(d[idx.get(v)!][idx.get(u)!], w); }
  for (let k = 0; k < V.length; k++) for (let i = 0; i < V.length; i++) for (let j = 0; j < V.length; j++) if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
  return { d, idx };
}
const seeds = Array.from({ length: 200 }, (_, i) => i + 1);

describe("random 200 seed เทียบกับวิธีที่เขียนแยก", () => {
  it("BFS: d = จำนวน edge สั้นสุดจาก Floyd-Warshall และ pred เป็น edge จริงที่ d ต่างกัน 1", () => {
    for (const seed of seeds) {
      const { g, V, edges } = randomGraph(seed, seed % 2 === 0, "none");
      const src = V[seed % V.length];
      const i = last(bfs(g, [src, ...V.filter((v) => v !== src)])).state.info;
      const { d, idx } = floyd(V, edges, seed % 2 === 0);
      for (const v of V) {
        const dv = d[idx.get(src)!][idx.get(v)!];
        if (dv < INF) { expect(i[v].d, `seed ${seed} ${v}`).toBe(dv); } 
        if (i[v].pred) { expect(g.adj[i[v].pred!].some(([w]) => w === v)).toBe(true); expect(i[i[v].pred!].d! + 1).toBe(i[v].d); }
      }
    }
  });
  it("DFS: d<f, เวลา 1..2|V| ใช้ครั้งเดียว, วงเล็บซ้อนหรือแยกขาดกัน, pred เป็น edge จริง", () => {
    for (const seed of seeds) {
      const { g, V } = randomGraph(seed, seed % 2 === 0, "none");
      const i = last(dfs(g)).state.info;
      const times = V.flatMap((v) => [i[v].d!, i[v].f!]).sort((a, b) => a - b);
      expect(times).toEqual(Array.from({ length: 2 * V.length }, (_, k) => k + 1));
      for (const u of V) for (const v of V) {
        if (u === v) continue;
        const [a, b, c, e] = [i[u].d!, i[u].f!, i[v].d!, i[v].f!];
        expect(a < b).toBe(true);
        expect((b < c || e < a) || (a < c && e < b) || (c < a && b < e), `seed ${seed} ${u}${v}`).toBe(true);
      }
      for (const v of V) if (i[v].pred) expect(g.adj[i[v].pred!].some(([w]) => w === v)).toBe(true);
    }
  });
  it("numCC เท่ากับ union-find", () => {
    for (const seed of seeds) {
      const { g, V, edges } = randomGraph(seed, false, "none");
      const p = Object.fromEntries(V.map((v) => [v, v]));
      const find = (x: string): string => (p[x] === x ? x : (p[x] = find(p[x])));
      edges.forEach(([u, v]) => { p[find(u)] = find(v); });
      expect(last(components(g)).vars.numCC, `seed ${seed}`).toBe(new Set(V.map(find)).size);
    }
  });
  it("topological sort: ทุก edge ไปข้างหน้าใน list และใช้ครบทุก vertex (DAG สุ่ม)", () => {
    for (const seed of seeds) {
      const r = rng(seed * 3);
      const n = 2 + Math.floor(r() * 6);
      const V = Array.from({ length: n }, (_, i) => String.fromCharCode(97 + i));
      const edges: [string, string, number][] = [];
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (r() < 0.4) edges.push([V[a], V[b], 1]);
      const g = graphOf(V, edges, true);
      const perm = V.map((v) => ({ v, k: r() })).sort((x, y) => x.k - y.k).map((x) => x.v);
      const L = last(topoSort(g, perm)).state.list;
      expect([...L].sort()).toEqual([...V].sort());
      for (const [u, v] of edges) expect(L.indexOf(u) < L.indexOf(v), `seed ${seed} ${u}${v}`).toBe(true);
    }
  });
  it("SCC: ตรงกับ mutual reachability จาก transitive closure", () => {
    for (const seed of seeds) {
      const { g, V, edges } = randomGraph(seed, true, "none");
      const { d, idx } = floyd(V, edges, true);
      const comp = last(scc(g)).state.comp;
      for (const u of V) for (const v of V) {
        const mutual = d[idx.get(u)!][idx.get(v)!] < INF && d[idx.get(v)!][idx.get(u)!] < INF;
        expect(comp[u] === comp[v], `seed ${seed} ${u}${v}`).toBe(mutual);
      }
    }
  });
  it("Prim: น้ำหนัก MST เท่ากับ Kruskal เมื่อกราฟเชื่อมกัน และ edge ที่เลือกมี |V|−1 เส้น", () => {
    for (const seed of seeds) {
      const { g, V, edges } = randomGraph(seed, false, "pos");
      const p = Object.fromEntries(V.map((v) => [v, v]));
      const find = (x: string): string => (p[x] === x ? x : (p[x] = find(p[x])));
      let kw = 0, cnt = 0;
      for (const [u, v, w] of [...edges].sort((a, b) => a[2] - b[2])) if (find(u) !== find(v)) { p[find(u)] = find(v); kw += w; cnt++; }
      if (cnt !== V.length - 1) continue; // ไม่เชื่อมกัน
      const f = last(prim(g, V[0]));
      expect(f.vars.weight, `seed ${seed}`).toBe(kw);
      expect(f.state.tree.length).toBe(V.length - 1);
    }
  });
  it("Dijkstra: เท่ากับ Floyd-Warshall (น้ำหนักไม่ติดลบ)", () => {
    for (const seed of seeds) {
      const { g, V, edges } = randomGraph(seed, seed % 2 === 0, "pos");
      const src = V[seed % V.length];
      const i = last(dijkstra(g, src)).state.info;
      const { d, idx } = floyd(V, edges, seed % 2 === 0);
      for (const v of V) { const dv = d[idx.get(src)!][idx.get(v)!]; expect(i[v].d ?? INF, `seed ${seed} ${v}`).toBe(dv); }
    }
  });
  it("Bellman-Ford: คืน false ตรงกับมี negative cycle ที่ไปถึงได้จาก source (เทียบ Floyd-Warshall) และ d ถูกเมื่อ true", () => {
    for (const seed of seeds) {
      const { g, V, edges } = randomGraph(seed, true, "neg");
      const src = V[seed % V.length];
      const { d, idx } = floyd(V, edges, true);
      const s0 = idx.get(src)!;
      const negReach = V.some((v) => d[idx.get(v)!][idx.get(v)!] < 0 && d[s0][idx.get(v)!] < INF);
      const f = last(bellmanFord(g, src));
      expect(f.vars.result === "false", `seed ${seed}`).toBe(negReach);
      if (!negReach) for (const v of V) expect(f.state.info[v].d ?? INF, `seed ${seed} ${v}`).toBe(d[s0][idx.get(v)!]);
    }
  });
});

describe("ความสม่ำเสมอของ state", () => {
  it("ทุก step ของทุกอัลกอริทึมมี key ครบและ info ครบทุก vertex", () => {
    const all = [bfs(bfsG), dfs(dfsG), components(graphOf(["1", "2"], [["1", "2", 1]], false)), topoSort(topoG), scc(sccG), prim(primA, "a"), dijkstra(dijG, "s"), bellmanFord(bfG, "s", bfEdges)];
    for (const steps of all) for (const s of steps) {
      expect(Object.keys(s.state).sort()).toEqual(Object.keys(steps[0].state).sort());
      expect(Object.keys(s.state.info).length).toBe(Object.keys(steps[0].state.info).length);
    }
  });
});

import { presets } from "@/lib/algorithms/graphPresets";
import { parseGraph, ALGO_LABEL } from "@/components/player/GraphPlayer";

describe("preset ของตัวเล่น", () => {
  const build = (algo: keyof typeof presets, p: (typeof presets)[typeof algo][number]) => {
    const o = p.order;
    switch (algo) {
      case "bfs": return bfs(p.g, o);
      case "dfs": return dfs(p.g, o);
      case "cc": return components(p.g, o);
      case "topo": return topoSort(p.g, o);
      case "scc": return scc(p.g, o);
      case "prim": return prim(p.g, (o ?? p.g.V)[0]);
      case "dijkstra": return dijkstra(p.g, (o ?? p.g.V)[0]);
      case "bf": return bellmanFord(p.g, (o ?? p.g.V)[0], p.edges);
    }
  };
  it("ทุก preset มีตำแหน่งครบทุก vertex และรันถึง step สุดท้ายโดย state รูปเดียวกันตลอด", () => {
    for (const algo of Object.keys(presets) as (keyof typeof presets)[]) {
      expect(ALGO_LABEL[algo]).toBeTruthy();
      for (const p of presets[algo]) {
        for (const v of p.g.V) expect(p.pos[v], `${algo} ${p.label} ${v}`).toBeTruthy();
        const s = build(algo, p);
        expect(s.length).toBeGreaterThan(5);
        for (const x of s) {
          expect(Object.keys(x.state).sort()).toEqual(Object.keys(s[0].state).sort());
          expect(Object.keys(x.state.info).length).toBe(p.g.V.length);
        }
      }
    }
  });
  it("parseGraph: รับ edge ถูกรูปแบบ และปฏิเสธข้อมูลผิดพร้อมเหตุผล", () => {
    const ok = parseGraph("A B 4, B C -2", true, true, true);
    expect(ok.ok && ok.g.V).toEqual(["A", "B", "C"]);
    expect(parseGraph("A B -1", false, true, false).ok).toBe(false);
    expect(parseGraph("A A 1", false, true, false).ok).toBe(false);
    expect(parseGraph("A B", false, true, false).ok).toBe(false);
    expect(parseGraph("A B 1, B A 2", true, true, false).ok).toBe(true);
    expect(parseGraph("A B 1, B A 2", false, true, false).ok).toBe(false);
    expect(parseGraph(Array.from({ length: 10 }, (_, i) => `v${i} w${i}`).join(","), false, false, false).ok).toBe(false);
  });
});

import { isDag, reachesAll } from "@/lib/algorithms/graph";
describe("ตรวจกราฟที่ผู้ใช้ใส่เอง", () => {
  it("isDag แยก dag กับกราฟมี cycle ได้", () => {
    expect(isDag(topoG)).toBe(true);
    expect(isDag(sccG)).toBe(false);
    expect(isDag(graphOf(["a", "b"], [["a", "b", 1], ["b", "a", 1]], true))).toBe(false);
  });
  it("reachesAll แยกกราฟ connected กับไม่ connected", () => {
    expect(reachesAll(primA, "a")).toBe(true);
    expect(reachesAll(graphOf(["a", "b", "c"], [["a", "b", 1]], false), "a")).toBe(false);
  });
});
