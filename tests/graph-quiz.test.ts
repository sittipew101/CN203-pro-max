import { describe, expect, it } from "vitest";
import { GRAPH_KINDS, SKILL_KINDS, SKILL_LABEL, check, checkPart, countTopo, makeQuestion, type Choice, type DoIt, type Question } from "@/lib/quiz/graphQuiz";
import { graphOf } from "@/lib/algorithms/graph";

const seeds = Array.from({ length: 200 }, (_, i) => i + 1);
const rebuild = (s: { V: string[]; edges: [string, string, number][]; directed: boolean }) => graphOf(s.V, s.edges, s.directed);

describe("makeQuestion (graph)", () => {
  it("deterministic ต่อ seed, id = kind:seed, skill มีป้ายและอยู่ในตาราง", () => {
    for (const kind of GRAPH_KINDS) for (const seed of [1, 7, 99]) {
      const a = makeQuestion(kind, seed);
      expect(JSON.stringify(makeQuestion(kind, seed))).toBe(JSON.stringify(a));
      expect(a.id).toBe(`${kind}:${seed}`);
      expect(SKILL_LABEL[a.skill], `${kind} ${a.skill}`).toBeTruthy();
      expect(a.skill.startsWith("graph-")).toBe(true);
    }
    for (const kinds of Object.values(SKILL_KINDS)) for (const k of kinds) expect(GRAPH_KINDS).toContain(k);
    for (const kind of GRAPH_KINDS) expect(Object.values(SKILL_KINDS).flat(), kind).toContain(kind);
  });
  it("200 seed ต่อแบบ: ตัวเลือก 4 ตัวไม่ซ้ำ ตอบถูกผ่าน ข้อผิดมีเหตุผล why ขึ้นต้นตรงกับผล", () => {
    for (const kind of GRAPH_KINDS) for (const seed of seeds) {
      const q = makeQuestion(kind, seed);
      if ("options" in q) {
        expect(q.options.length, `${kind} ${seed}`).toBe(4);
        expect(new Set(q.options).size, `${kind} ${seed} ซ้ำ`).toBe(4);
        q.options.forEach((_, i) => { const r = check(q, { value: i }); expect(r.ok).toBe(i === q.answer); expect(r.why.startsWith(i === q.answer ? "ถูก" : "ไม่ใช่"), `${kind} ${seed} ${i}: ${r.why}`).toBe(true); expect(r.why.length).toBeGreaterThan(6); });
      }
      if ("parts" in q) q.parts.forEach((p, k) => {
        expect(new Set(p.options).size, `${kind} ${seed} part ${k}`).toBe(4);
        p.options.forEach((_, i) => { const r = checkPart(q, k, i); expect(r.ok).toBe(i === p.answer); expect(r.why.startsWith(i === p.answer ? "ถูก" : "ไม่ใช่"), `${kind} ${seed} ${k} ${i}: ${r.why}`).toBe(true); });
      });
    }
  });
  it("order-lines: บรรทัดไม่ซ้ำหลัง trim, สลับแล้วต่างจากเฉลย, รับเฉพาะลำดับถูก", () => {
    for (const seed of seeds) {
      const q = makeQuestion("order-lines", seed);
      if (q.kind !== "order-lines") throw new Error();
      expect(new Set(q.sorted.map((l) => l.trim())).size).toBe(q.sorted.length);
      expect(q.shuffled).not.toEqual(q.sorted);
      expect(check(q, { lines: q.sorted }).ok).toBe(true);
      expect(check(q, { lines: [...q.shuffled] }).ok).toBe(false);
    }
  });
});

describe("เฉลยตรงกับวิธีที่เขียนแยก (graph)", () => {
  const find = (kind: (typeof GRAPH_KINDS)[number], seed: number) => makeQuestion(kind, seed) as Choice;
  it("degree: นับ edge ตรง ๆ", () => {
    for (const seed of seeds) {
      const q = find("degree", seed);
      const v = /นี้ (\S+) มี/.exec(q.prompt)![1];
      const g = rebuild(q.shown!);
      const out = g.adj[v].length, inn = g.V.filter((u) => g.adj[u].some(([x]) => x === v)).length;
      expect(Number(q.options[q.answer])).toBe(q.prompt.includes("out-degree") ? out : inn);
    }
  });
  it("adj-sum: |E| ใน digraph, 2|E| ใน undirected", () => {
    for (const seed of seeds) {
      const q = find("adj-sum", seed);
      const m = Number(/\|E\| = (\d+)/.exec(q.prompt)![1]);
      expect(Number(q.options[q.answer])).toBe(q.prompt.startsWith("digraph") ? m : 2 * m);
    }
  });
  it("topo-valid: ตัวเลือกถูกเป็น topological order จริง และตัวเลือกผิดทุกตัวละเมิด edge", () => {
    for (const seed of seeds) {
      const q = find("topo-valid", seed);
      const ok = (s: string) => { const p = s.split(" "); return q.shown!.edges.every(([u, v]) => p.indexOf(u) < p.indexOf(v)) && new Set(p).size === q.shown!.V.length; };
      q.options.forEach((o, i) => expect(ok(o), `${seed} ${o}`).toBe(i === q.answer));
    }
  });
  it("cc-count: เท่ากับ union-find", () => {
    for (const seed of seeds) {
      const q = find("cc-count", seed);
      const p = Object.fromEntries(q.shown!.V.map((v) => [v, v]));
      const f = (x: string): string => (p[x] === x ? x : (p[x] = f(p[x])));
      q.shown!.edges.forEach(([u, v]) => { p[f(u)] = f(v); });
      expect(Number(q.options[q.answer])).toBe(new Set(q.shown!.V.map(f)).size);
    }
  });
  it("scc-count: เท่ากับจำนวนกลุ่ม mutual reachability", () => {
    for (const seed of seeds) {
      const q = find("scc-count", seed);
      const V = q.shown!.V, reach: Record<string, Set<string>> = Object.fromEntries(V.map((v) => [v, new Set([v])]));
      for (let k = 0; k < V.length; k++) for (const [u, v] of q.shown!.edges) for (const x of V) if (reach[x].has(u)) reach[x].add(v);
      const groups = new Set(V.map((v) => V.filter((u) => reach[v].has(u) && reach[u].has(v)).join("")));
      expect(Number(q.options[q.answer])).toBe(groups.size);
    }
  });
  it("exam-topo: นับ topological order ตรงกับการไล่ทุก permutation (กราฟ 7 vertex)", () => {
    const q = find("exam-topo", 1);
    const g = rebuild(q.shown!);
    const perms = (a: string[]): string[][] => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
    const n = perms(g.V).filter((p) => q.shown!.edges.every(([u, v]) => p.indexOf(u) < p.indexOf(v))).length;
    expect(countTopo(g)).toBe(n);
    expect(Number(q.options[q.answer])).toBe(n);
  });
  it("exam-prim / exam-dijkstra / exam-bf: ข้อสอบ 2/2558 ที่ source A ตรงค่าที่คำนวณมือ", () => {
    const bf = makeQuestion("exam-bf", 1) as DoIt;
    expect(bf.parts[0].options[bf.parts[0].answer]).toBe("4");
    expect(bf.parts[1].options[bf.parts[1].answer]).toBe("2");
    expect(bf.parts[2].options[bf.parts[2].answer]).toBe("1");
    const dj = makeQuestion("exam-dijkstra", 1) as DoIt;
    expect(dj.parts.slice(0, 3).map((p) => p.options[p.answer])).toEqual(["C", "D", "B"]);
    expect(dj.parts[3].options[dj.parts[3].answer]).toBe("B");
    const pr = makeQuestion("exam-prim", 7) as DoIt; // 7 % 7 = 0 → source A
    expect(pr.source).toContain("ตรงกับข้อนี้");
    expect(pr.parts.slice(0, 3).map((p) => p.options[p.answer])).toEqual(["(A, C) น้ำหนัก 2", "(D, G) น้ำหนัก 6", "(E, B) น้ำหนัก 6"]);
    expect(pr.parts[3].options[pr.parts[3].answer]).toBe("26");
  });
});
export type { Question };

describe("ไม่มีกรณีเสมอที่ทำให้เฉลยกำกวม", () => {
  it("do-dijkstra: ตัวที่ถูก extractMin ลำดับ 2 และ 3 มี d น้อยกว่าตัวอื่นใน Q อย่างเคร่งครัด", async () => {
    const { dijkstra } = await import("@/lib/algorithms/graph");
    for (const seed of seeds) {
      const q = makeQuestion("do-dijkstra", seed) as DoIt;
      const g = rebuild(q.shown);
      const wh = dijkstra(g, "A").filter((x) => x.code === "Dijkstra-Algorithm" && x.line === 7);
      for (const i of [1, 2]) { const st = wh[i].state; if (st.queue.length > 1) expect(st.info[st.queue[0]].d!, `seed ${seed}`).toBeLessThan(st.info[st.queue[1]].d!); }
    }
  });
  it("exam-prim: edge ผิดที่ข้าม cut ได้มีน้ำหนักมากกว่า light edge เสมอ", () => {
    for (const seed of seeds) {
      const q = makeQuestion("exam-prim", seed) as DoIt;
      q.parts.slice(0, -1).forEach((p) => {
        const w = (t: string) => Number(/น้ำหนัก (\d+)/.exec(t)![1]);
        p.options.forEach((o, i) => { if (i !== p.answer && p.whys[i].includes("ข้าม cut ได้")) expect(w(o), `seed ${seed} ${o}`).toBeGreaterThan(w(p.options[p.answer])); });
      });
    }
  });
});
