import { avgProbes, designN, hashOf, h2, isPrime, loadFor, openBuild, probeIndex, type Cell, type Cfg, type Method } from "../algorithms/hash";
import { hashCode } from "../algorithms/hashCode";
import { rng, shuffle } from "./rng";

// โจทย์ทุกข้อสร้างจากเอนจินใน hash.ts ไม่มีเฉลยที่เขียนมือ N เป็นจำนวนเฉพาะ (สไลด์หน้า 6) ยกเว้นข้อที่ถามเรื่อง N ไม่เป็นจำนวนเฉพาะโดยตรง
// probe length นับครั้งแรกและนับช่องสุดท้ายที่เจอ (ตามตัวอย่างหน้า 22 และเฉลย Hw07/Hw08)

export const HASH_KINDS = ["index", "next-cell", "cluster", "order-lines", "do-it", "build-table", "exam-sum", "exam-design", "exam-formula", "exam-gcd", "exam-cluster"] as const;
export type HKind = (typeof HASH_KINDS)[number];

interface Base { id: string; skill: string }
export interface Shown { label: string; table: Cell[]; hi?: number[] }
export interface Choice extends Base { kind: "index" | "next-cell" | "cluster" | "exam-formula"; source?: string; prompt: string; tables: Shown[]; options: string[]; answer: number; whys: string[] }
export interface Part { prompt: string; options: string[]; answer: number; whys: string[] }
export interface DoIt extends Base { kind: "do-it"; prompt: string; tables: Shown[]; parts: Part[] }
export interface OrderLines extends Base { kind: "order-lines"; fn: "hashInsert" | "hashSearch"; shuffled: string[]; sorted: string[] }
export interface BuildTable extends Base { kind: "build-table"; method: Method; N: number; c?: number; keys: number[]; rows: [number, number][]; notes: string[] }
export interface ExamNum extends Base { kind: "exam-sum" | "exam-design" | "exam-gcd" | "exam-cluster"; source: string; prompt: string; tables: Shown[]; answer: number; why: string }
export type Question = Choice | DoIt | OrderLines | BuildTable | ExamNum;
export type Answer = { value: number } | { lines: string[] } | { rows: number[][] };
export interface Result { ok: boolean; why: string }

const same = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y);
const PRIMES = [7, 11, 13, 17, 19, 23];
export const METHOD_LABEL: Record<Method, string> = { linear: "linear probing", quadratic: "quadratic probing", double: "double hashing" };
const formula = (cfg: Cfg) => (cfg.method === "linear" ? "h'(k, i) = (h(k) + i) mod N" : cfg.method === "quadratic" ? "h'(k, i) = (h(k) + i²) mod N" : `h'(k, i) = (h(k) + i·h2(k)) mod N, h2(k) = ${cfg.c} − (k mod ${cfg.c})`);
const pick = <T,>(r: () => number, a: readonly T[]) => a[Math.floor(r() * a.length)];
function distinct(r: () => number, n: number, lo: number, hi: number, not: number[] = []) {
  const s = new Set<number>();
  while (s.size < n) { const k = lo + Math.floor(r() * (hi - lo + 1)); if (!not.includes(k)) s.add(k); }
  return [...s];
}
function mkCfg(r: () => number, method?: Method): Cfg {
  const m = method ?? pick(r, ["linear", "quadratic", "double"] as const);
  const N = pick(r, PRIMES.slice(1));
  return { method: m, N, c: m === "double" ? pick(r, [3, 5, 7].filter((c) => c < N)) : undefined };
}
function options4(r: () => number, ans: number, cands: number[], lo: number, hi: number) {
  const s = new Set<number>([ans]);
  for (const c of cands) if (c >= lo && c <= hi) s.add(c);
  for (let t = 0; s.size < 4 && t < 200; t++) s.add(lo + Math.floor(r() * (hi - lo + 1)));
  return shuffle(r, [...s].slice(0, 4).sort((a, b) => (a === ans ? -1 : b === ans ? 1 : 0)));
}

/** ตารางที่มี key อยู่ประมาณครึ่งหนึ่ง และ key ใหม่ที่ช่องแรกที่ลองมีของแล้ว */
function scenario(r: () => number, cfg: Cfg) {
  for (let t = 0; t < 500; t++) {
    const have = distinct(r, Math.max(2, Math.floor(cfg.N / 2) + Math.floor(r() * 2)), 1, 99);
    const b = openBuild(cfg, have);
    if (b.probes.some((p) => !Number.isFinite(p))) continue;
    const k = distinct(r, 1, 1, 99, have)[0];
    if (b.table[hashOf(k, cfg.N)] === null) continue;
    const seq: number[] = [];
    let i = 0;
    for (; i < cfg.N; i++) { const j = probeIndex(cfg, k, i); seq.push(j); if (b.table[j] === null) break; }
    if (i === cfg.N) continue;
    return { have, table: b.table, k, seq };
  }
  throw new Error("ไม่พบโจทย์");
}

export function makeQuestion(kind: HKind, seed: number): Question {
  const r = rng(seed);
  const id = `${kind}:${seed}`;
  switch (kind) {
    case "index": {
      const N = pick(r, PRIMES);
      const k = 20 + Math.floor(r() * 980);
      const a = k % N;
      const cands = [Math.floor(k / N), (a + 1) % N, N - 1 - a, k % (N + 1)];
      const opts = options4(r, a, cands, 0, Math.max(N - 1, Math.floor(k / N)));
      const q = Math.floor(k / N);
      return { kind, id, skill: "hash-index", prompt: `h(k) = k mod N, N = ${N} ใส่ key ${k} ที่ช่องไหน`, tables: [], options: opts.map(String), answer: opts.indexOf(a),
        whys: opts.map((o) => (o === a ? `ถูก ${k} = ${q} × ${N} + ${a} เศษคือ ${a}` : o === q && o !== a ? `ไม่ใช่ ${o} คือผลหาร (${k} ÷ ${N}) h(k) คือเศษ ${a}` : o >= N ? `ไม่ใช่ ตารางมีช่อง 0 ถึง ${N - 1} index ต้องไม่เกิน ${N - 1} ที่ถูกคือ ${a}` : `ไม่ใช่ ${k} mod ${N} = ${a}`)) };
    }
    case "next-cell": {
      const cfg = mkCfg(r);
      const s = scenario(r, cfg);
      const ans = s.seq.at(-1)!;
      const first = hashOf(s.k, cfg.N);
      const lin = (() => { for (let i = 0; i < cfg.N; i++) { const j = probeIndex({ ...cfg, method: "linear" }, s.k, i); if (s.table[j] === null) return j; } return -1; })();
      const opts = options4(r, ans, [first, lin, (first + 1) % cfg.N], 0, cfg.N - 1);
      return { kind, id, skill: "hash-probe", prompt: `${METHOD_LABEL[cfg.method]}, N = ${cfg.N}: ${formula(cfg)} ตารางตอนนี้ตามรูป insert key ${s.k} (h(${s.k}) = ${first}) ได้ที่ช่องไหน`, tables: [{ label: "ก่อน insert", table: s.table, hi: [first] }], options: opts.map(String), answer: opts.indexOf(ans),
        whys: opts.map((o) => (o === ans ? `ถูก ลองช่อง ${s.seq.join(" → ")} ช่องสุดท้ายว่าง (probe length ${s.seq.length})` : o === first ? `ไม่ใช่ ช่อง ${first} คือ h(k) แต่ถูกใช้แล้ว (T[${first}] = ${s.table[first]}) ต้องลองต่อ` : o === lin && cfg.method !== "linear" ? `ไม่ใช่ ${o} คือคำตอบของ linear probing ข้อนี้ใช้ ${METHOD_LABEL[cfg.method]} ซึ่งลองช่อง ${s.seq.join(" → ")}` : s.table[o] !== null ? `ไม่ใช่ ช่อง ${o} มี key ${s.table[o]} อยู่แล้ว` : `ไม่ใช่ ลำดับช่องที่ลองคือ ${s.seq.join(" → ")} ช่อง ${o} ไม่อยู่ในลำดับนั้นก่อนเจอช่องว่าง`)) };
    }
    case "cluster": {
      const method = pick(r, ["linear", "quadratic", "double"] as const);
      const N = pick(r, [11, 13, 17, 19]);
      const c = pick(r, [3, 5, 7].filter((x) => x < N));
      const cfg: Cfg = { method, N, c: method === "double" ? c : undefined };
      let a = 0, b = 0;
      for (let t = 0; t < 200; t++) { a = 10 + Math.floor(r() * 80); b = a + N * (1 + Math.floor(r() * 5)); if (h2(a, c) !== h2(b, c)) break; }
      const seqA = [0, 1, 2, 3].map((i) => probeIndex(cfg, a, i)), seqB = [0, 1, 2, 3].map((i) => probeIndex(cfg, b, i));
      const sameSeq = same(seqA, seqB);
      return { kind, id, skill: "hash-cluster", prompt: `${METHOD_LABEL[cfg.method]}, N = ${N}${method === "double" ? `, h2(k) = ${c} − (k mod ${c})` : ""}: key ${a} กับ ${b} มี h(k) เท่ากันคือ ${hashOf(a, N)} ลำดับช่องที่ลองของสอง key นี้เหมือนกันทุกครั้งไหม`, tables: [],
        options: ["เหมือนกันทุกครั้ง", "เริ่มที่ช่องเดียวกัน แต่แยกทางกันตั้งแต่ครั้งที่สอง"], answer: sameSeq ? 0 : 1,
        whys: sameSeq ? [`ถูก ${METHOD_LABEL[method]} ลำดับขึ้นกับ h(k) กับ i เท่านั้น ทั้งสอง key ลอง ${seqA.join(", ")}, ... เหมือนกัน นี่คือ ${method === "linear" ? "primary clustering (และ secondary clustering)" : "secondary clustering"} (หน้า 23, 26)`, "ไม่ใช่ สูตรนี้ไม่มีส่วนที่ขึ้นกับตัว key นอกจาก h(k) ที่เท่ากัน ลำดับจึงเหมือนกัน"]
          : [`ไม่ใช่ h2(${a}) = ${h2(a, c)} ส่วน h2(${b}) = ${h2(b, c)} ต่างกัน ลำดับของ ${a} คือ ${seqA.join(", ")} ส่วน ${b} คือ ${seqB.join(", ")}`, `ถูก double hashing ใช้ step size h2(k) ที่ขึ้นกับ key (หน้า 27) ${a} ลอง ${seqA.join(", ")} ส่วน ${b} ลอง ${seqB.join(", ")}`] };
    }
    case "order-lines": {
      const fn = pick(r, ["hashInsert", "hashSearch"] as const);
      const sorted = hashCode[fn].slice(1).map(String);
      let sh = shuffle(r, sorted);
      if (same(sh, sorted)) sh = [...sorted].reverse();
      return { kind, id, skill: "hash-code", fn, shuffled: sh, sorted };
    }
    case "do-it": {
      const cfg = mkCfg(r);
      const s = scenario(r, cfg);
      const j = s.seq.at(-1)!;
      const pl = s.seq.length;
      const idxOpts = options4(r, j, [hashOf(s.k, cfg.N), (j + 1) % cfg.N, (j + cfg.N - 1) % cfg.N], 0, cfg.N - 1);
      const plOpts = options4(r, pl, [pl + 1, pl - 1, 1], 1, 5);
      const h0 = hashOf(s.k, cfg.N);
      const h0Opts = options4(r, h0, [(h0 + 1) % cfg.N, Math.floor(s.k / cfg.N)], 0, cfg.N - 1);
      return { kind, id, skill: "hash-do", prompt: `${METHOD_LABEL[cfg.method]}, N = ${cfg.N}: ${formula(cfg)} insert key ${s.k} ลงตารางนี้ ตอบทีละคำถาม`, tables: [{ label: "ก่อน insert", table: s.table, hi: [hashOf(s.k, cfg.N)] }],
        parts: [
          { prompt: `h(${s.k}) = ${s.k} mod ${cfg.N} คือช่องไหน`, options: h0Opts.map(String), answer: h0Opts.indexOf(h0), whys: h0Opts.map((o) => (o === h0 ? `ถูก ${s.k} mod ${cfg.N} = ${h0}` : `ไม่ใช่ ${s.k} mod ${cfg.N} = ${h0}`)) },
          { prompt: "ลองกี่ครั้ง (probe length) จนเจอช่องว่าง", options: plOpts.map(String), answer: plOpts.indexOf(pl), whys: plOpts.map((o) => (o === pl ? `ถูก ลอง ${s.seq.join(" → ")} ช่องสุดท้ายว่าง นับ ${pl} ครั้งรวมช่องว่าง` : `ไม่ใช่ ลำดับช่องคือ ${s.seq.join(" → ")} มี ${pl} ช่อง`)) },
          { prompt: `${s.k} ถูกใส่ที่ช่องไหน`, options: idxOpts.map(String), answer: idxOpts.indexOf(j), whys: idxOpts.map((o) => (o === j ? `ถูก ช่อง ${j} คือช่องแรกในลำดับ ${s.seq.join(" → ")} ที่ว่าง` : `ไม่ใช่ ใส่ที่ช่อง ${j} (ลำดับ ${s.seq.join(" → ")})`)) },
        ] as Part[] };
    }
    case "build-table": {
      const cfg = mkCfg(r);
      const keys = distinct(r, 6, 1, 60);
      const b = openBuild(cfg, keys);
      if (b.probes.some((p) => !Number.isFinite(p))) return makeQuestion(kind, seed + 100000);
      const rows: [number, number][] = keys.map((k, i) => [b.table.indexOf(k), b.probes[i]]);
      return { kind, id, skill: "hash-build", method: cfg.method, N: cfg.N, c: cfg.c, keys, rows, notes: keys.map((k, i) => `${k}: ${b.seqs[i].join(" → ")}`) };
    }
    case "exam-sum": {
      const cfg: Cfg = { method: "linear", N: pick(r, [11, 13, 17]) };
      const keys = distinct(r, 7, 1, 60);
      const b = openBuild(cfg, keys);
      const ans = b.probes.reduce((x, y) => x + y, 0);
      return { kind, id, skill: "hash-exam", source: "แนว Hw08 ข้อ 2ข (ปลายภาค 2548)", prompt: `linear probing, h(k) = k mod ${cfg.N}, N = ${cfg.N} insert ${keys.join(", ")} ตามลำดับ ผลรวมของ probe length ของทุก key เป็นเท่าไร (ค่าเฉลี่ย = ผลรวม / ${keys.length})`, tables: [], answer: ans,
        why: `probe length ของแต่ละ key: ${keys.map((k, i) => `${k}→${b.seqs[i].join(",")} (${b.probes[i]})`).join("; ")} รวม ${ans}` };
    }
    case "exam-design": {
      const L = pick(r, [0.5, 0.6, 2 / 3, 0.75, 0.8]);
      const scheme = pick(r, ["linear", "linear", "quadratic", "chaining"] as const);
      const found = scheme === "quadratic" ? false : r() < 0.4;
      const target = Math.round(avgProbes(scheme, L, found) * 1000) / 1000;
      const n = 5 + Math.floor(r() * 40);
      const Lx = loadFor(scheme, found, target);
      const N = designN(n, Lx);
      const name = { linear: "linear probing", quadratic: "quadratic probing", chaining: "separate chaining" }[scheme];
      return { kind, id, skill: "hash-design", source: "แนว Hw08 ข้อ 2ก และเอกสาร How to design", prompt: `เก็บ ${n} item ด้วย ${name} ต้องการให้ค่าเฉลี่ยจำนวน probe ของการค้นหาแบบ${found ? "เจอ" : "ไม่เจอ"}ไม่เกิน ${target} ต้องเลือกขนาดตาราง N (จำนวนเฉพาะที่น้อยที่สุดที่ใช้ได้) เป็นเท่าไร`, tables: [], answer: N,
        why: `สูตรหน้า 30 ให้ L ≤ ${Math.round(Lx * 1000) / 1000} จึง N ≥ n/L = ${n}/${Math.round(Lx * 1000) / 1000} ≈ ${Math.round((n / Lx) * 100) / 100} เลือกจำนวนเฉพาะที่ไม่น้อยกว่านั้นคือ ${N} (สไลด์หน้า 6 ให้ N เป็นจำนวนเฉพาะ)` };
    }
    case "exam-formula": {
      const L = pick(r, [0.5, 0.6, 0.75, 0.8]);
      const scheme = pick(r, ["linear", "quadratic", "chaining"] as const);
      const found = r() < 0.5;
      const ans = avgProbes(scheme, L, found);
      const wrong = [avgProbes(scheme, L, !found), ...(["linear", "quadratic", "chaining"] as const).filter((s) => s !== scheme).map((s) => avgProbes(s, L, found))];
      const vals = [...new Set([ans, ...wrong].map((x) => Math.round(x * 1000) / 1000))].slice(0, 4);
      while (vals.length < 4) vals.push(Math.round((ans + vals.length) * 1000) / 1000);
      const a = Math.round(ans * 1000) / 1000;
      const opts = shuffle(r, vals);
      const name = { linear: "linear probing", quadratic: "quadratic probing (หรือ double hashing)", chaining: "separate chaining" }[scheme];
      const explain = (o: number): string => {
        const hit = (["linear", "quadratic", "chaining"] as const).flatMap((s) => [true, false].map((f) => ({ s, f }))).find(({ s, f }) => Math.round(avgProbes(s, L, f) * 1000) / 1000 === o);
        return hit ? `ไม่ใช่ ${o} คือค่าของ ${hit.s === "quadratic" ? "quadratic/double" : hit.s === "chaining" ? "separate chaining" : "linear probing"} แบบ${hit.f ? "เจอ" : "ไม่เจอ"} ที่ L = ${L}` : "ไม่ใช่ ไม่ตรงกับสูตรของวิธีนี้";
      };
      return { kind, id, skill: "hash-design", source: "แนวสไลด์หน้า 30-31", prompt: `load factor L = ${L} ${name} ค่าเฉลี่ยจำนวน probe ของการค้นหาแบบ${found ? "เจอ" : "ไม่เจอ"}ตามสูตรหน้า 30 เป็นเท่าไร`, tables: [], options: opts.map(String), answer: opts.indexOf(a),
        whys: opts.map((o) => (o === a ? `ถูก ${scheme === "linear" ? (found ? "1/2 + 1/(2(1−L))" : "1/2 + 1/(2(1−L)²)") : scheme === "quadratic" ? (found ? "(1/L) ln(1/(1−L))" : "1/(1−L)") : found ? "1 + L/2" : "1 + L"} = ${a}` : explain(o))) };
    }
    case "exam-gcd": {
      const [a, N] = pick(r, [[16, 64], [4, 12], [6, 15], [10, 25], [8, 20], [9, 21], [14, 49], [12, 18]] as const);
      const ans = new Set(Array.from({ length: 4 * N }, (_, i) => (i * a) % N)).size;
      const g = (x: number, y: number): number => (y ? g(y, x % y) : x);
      return { kind, id, skill: "hash-exam", source: "แนว Hw07 ข้อ 1ก (ปลายภาค 2549)", prompt: `hash function h(k) = (k × ${a}) mod ${N} กับตารางขนาด N = ${N} ถ้า key เป็นจำนวนเต็มใด ๆ จะใช้ช่องของตารางได้กี่ช่อง (จากทั้งหมด ${N} ช่อง)`, tables: [], answer: ans,
        why: `k × ${a} mod ${N} ได้เฉพาะพหุคูณของ gcd(${a}, ${N}) = ${g(a, N)} จึงมี ${N} / ${g(a, N)} = ${ans} ค่า (ช่อง 0, ${g(a, N)}, ${2 * g(a, N)}, ...) ที่เหลือไม่ถูกใช้ hash function นี้จึงไม่กระจายอย่างสม่ำเสมอ` };
    }
    case "exam-cluster": {
      const N = pick(r, [47, 53, 59, 61, 67]);
      const m = 6 + Math.floor(r() * 7);
      const a = 1 + Math.floor(r() * (N - 1));
      const keys = Array.from({ length: m }, (_, i) => a + N * (1 + i));
      const method = pick(r, ["linear", "quadratic"] as const);
      const b = openBuild({ method, N }, keys);
      const sum = b.probes.reduce((x, y) => x + y, 0);
      return { kind, id, skill: "hash-exam", source: "แนว Hw07 ข้อ 2 (ปลายภาค 2550)", prompt: `${METHOD_LABEL[method]}, N = ${N}, h(k) = k mod ${N} insert ${keys.join(", ")} (${m} ตัว ห่างกัน ${N}) ตามลำดับ ผลรวมของ probe length ทุกตัวเป็นเท่าไร`, tables: [], answer: sum,
        why: `ทุก key มี h(k) = ${a} เท่ากัน ตัวที่ j ชนกับ j − 1 ตัวก่อนหน้าทุกตัว จึงใช้ probe length = j (1 ถึง ${m}) รวม ${m}(${m}+1)/2 = ${sum} (เหมือนเฉลย Hw07 ที่รวม 1 + 2 + ... + 72 = 2628)` };
    }
  }
}

export function check(q: Question, a: Answer): Result {
  switch (q.kind) {
    case "index": case "next-cell": case "cluster": case "exam-formula": {
      const v = "value" in a ? a.value : -1;
      return { ok: v === q.answer, why: q.whys[v] ?? "" };
    }
    case "do-it": return { ok: false, why: "ตอบทีละส่วน ใช้ checkPart" };
    case "order-lines": {
      const lines = "lines" in a ? a.lines : [];
      const ok = same(lines.map((l) => l.trim()), q.sorted.map((l) => l.trim()));
      const i = lines.findIndex((l, x) => l.trim() !== q.sorted[x].trim());
      return { ok, why: ok ? "เรียงถูก" : `ลำดับที่ ${i + 1} ควรเป็น "${q.sorted[i].trim()}" แต่ใส่ "${(lines[i] ?? "").trim()}"` };
    }
    case "build-table": {
      const rows = "rows" in a ? a.rows : [];
      const ok = same(rows, q.rows);
      const i = rows.findIndex((row, x) => !same(row, q.rows[x]));
      return { ok, why: ok ? "ถูกทุกแถว" : `แถว key ${q.keys[i]} ไม่ตรง ที่ถูกคือช่อง ${q.rows[i][0]} probe length ${q.rows[i][1]} (ลำดับช่องที่ลอง ${q.notes[i]}) ลองไล่ตามสูตร h'(k, i) ทีละ key ตามลำดับ key ก่อนหน้าครองช่องไว้แล้ว` };
    }
    case "exam-sum": case "exam-design": case "exam-gcd": case "exam-cluster": {
      const v = "value" in a ? a.value : NaN;
      return { ok: v === q.answer, why: v === q.answer ? q.why : `ที่ถูกคือ ${q.answer}: ${q.why}` };
    }
  }
}
export function checkPart(q: DoIt, i: number, v: number): Result {
  const p = q.parts[i];
  return { ok: v === p.answer, why: p.whys[v] || (v === p.answer ? "ถูก" : "ไม่ใช่") };
}

export const SKILL_KINDS: Record<string, HKind[]> = {
  "hash-index": ["index"], "hash-probe": ["next-cell"], "hash-cluster": ["cluster"], "hash-code": ["order-lines"], "hash-do": ["do-it"],
  "hash-build": ["build-table"], "hash-exam": ["exam-sum", "exam-gcd", "exam-cluster"], "hash-design": ["exam-design", "exam-formula"], "hash-concepts": ["cluster"],
};
export const SKILL_LABEL: Record<string, string> = {
  "hash-index": "คำนวณ h(k)", "hash-probe": "ช่องถัดไปที่ลอง", "hash-cluster": "primary/secondary clustering", "hash-code": "ลำดับขั้นตอน", "hash-do": "ทำ insert เอง",
  "hash-build": "สร้างตารางทีละ key", "hash-exam": "โจทย์แนวข้อสอบ", "hash-design": "ออกแบบขนาดตารางและสูตร probe", "hash-concepts": "แนวคิด hash table",
};
export { isPrime };
