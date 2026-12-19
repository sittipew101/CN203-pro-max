import type { Step } from "./step";
import type { hashCode } from "./hashCode";

// hash table ตามสไลด์ Lec04: h(k) = k mod N, open addressing (linear, quadratic, double hashing) และ separate chaining
// "probe" = การเข้าถึงช่องของตารางหนึ่งครั้ง รวมครั้งที่เจอช่องว่าง (สไลด์หน้า 18, ตัวอย่างหน้า 22) ครั้งแรกนับเสมอ

export type Method = "linear" | "quadratic" | "double";
export interface Cfg { method: Method; N: number; /** ค่าคงที่ของ h2(k) = c − (k mod c) (สไลด์หน้า 27) ใช้เมื่อ double */ c?: number }
export type Cell = number | null;
export interface HS { table: Cell[]; chains: number[][]; hi: number[] }
export type Op = { op: "insert" | "search"; k: number };

export const hashOf = (k: number, N: number) => ((k % N) + N) % N;
/** step size ของ double hashing: c − (k mod c) อยู่ใน 1..c ไม่เป็น 0 */
export const h2 = (k: number, c: number) => c - (((k % c) + c) % c);

/** h'(k, i) ของสไลด์หน้า 21, 24, 27 */
export function probeIndex(cfg: Cfg, k: number, i: number): number {
  const h = hashOf(k, cfg.N);
  const off = cfg.method === "linear" ? i : cfg.method === "quadratic" ? i * i : i * h2(k, cfg.c ?? 7);
  return (h + off) % cfg.N;
}

/** hashInsert / hashSearch ทีละ step รับตารางเริ่มต้นและรายการสั่งงาน (insert/search) ต่อกัน */
export function hashRun(cfg: Cfg, ops: Op[], start?: Cell[]): Step<HS>[] {
  const table: Cell[] = start ? [...start] : Array(cfg.N).fill(null);
  const out: Step<HS>[] = [];
  const snap = (code: keyof typeof hashCode, line: number, vars: Step<HS>["vars"], focus: number[], explain: string, hi: number[] = focus) =>
    out.push({ code, line, depth: 0, state: { table: [...table], chains: [], hi }, vars: { ...vars }, focus, explain });
  for (const { op, k } of ops) {
    const ins = op === "insert";
    const code = ins ? "hashInsert" : "hashSearch";
    const v: Step<HS>["vars"] = { key: k, op, h: hashOf(k, cfg.N), probes: 0 };
    if (cfg.method === "double") v.h2 = h2(k, cfg.c ?? 7);
    snap(code, 0, v, [], `${ins ? "insert" : "search"} ${k}: h(${k}) = ${k} mod ${cfg.N} = ${v.h}`);
    snap(code, 1, { ...v, i: 0 }, [], "เริ่มที่ i = 0");
    let i = 0, j = -1;
    for (;;) {
      snap(code, 2, { ...v, i }, [], "เข้า loop");
      j = probeIndex(cfg, k, i);
      v.probes = i + 1;
      v.j = j; v.i = i;
      snap(code, 3, v, [j], `h'(${k}, ${i}) = ${cfg.method === "linear" ? `(${v.h} + ${i})` : cfg.method === "quadratic" ? `(${v.h} + ${i}²)` : `(${v.h} + ${i}·${v.h2})`} mod ${cfg.N} = ${j}  (probe ครั้งที่ ${i + 1})`);
      if (ins) {
        snap(code, 4, v, [j], table[j] === null ? `T[${j}] ว่าง` : `T[${j}] = ${table[j]} มีของแล้ว`);
        if (table[j] === null) {
          table[j] = k;
          snap(code, 5, v, [j], `ใส่ ${k} ที่ช่อง ${j}`);
          snap(code, 6, v, [j], `return ${j} ใช้ probe ทั้งหมด ${v.probes} ครั้ง`);
          break;
        }
        snap(code, 7, v, [j], "ชน");
        i++;
        snap(code, 8, { ...v, i }, [j], `i ← ${i} ลองช่องถัดไปในลำดับ`);
        if (i === cfg.N) {
          snap(code, 9, { ...v, i }, [], "i = N แล้ว วนครบ");
          snap(code, 10, { ...v, i, error: "hash table overflow" }, [], "hash table overflow");
          break;
        }
        snap(code, 9, { ...v, i }, [j], "i ≠ N วนต่อ");
      } else {
        snap(code, 4, v, [j], table[j] === k ? `T[${j}] = ${k} ตรงกับที่หา` : table[j] === null ? `T[${j}] ว่าง` : `T[${j}] = ${table[j]} ไม่ใช่ ${k}`);
        if (table[j] === k) {
          snap(code, 5, { ...v, found: 1 }, [j], `เจอที่ช่อง ${j} ใช้ probe ${v.probes} ครั้ง`);
          break;
        }
        snap(code, 6, v, [j], "ไม่ใช่");
        i++;
        snap(code, 7, { ...v, i }, [j], `i ← ${i}`);
        snap(code, 8, { ...v, i }, [j], table[j] !== null && i !== cfg.N ? "T[j] ไม่ว่างและ i ≠ N วนต่อ" : "หยุดวน");
        if (table[j] === null || i === cfg.N) {
          snap(code, 9, { ...v, found: 0 }, [], `return null ไม่เจอ (probe ${v.probes} ครั้ง รวมช่องว่าง)`);
          break;
        }
      }
    }
  }
  return out;
}

/** สร้างตารางด้วย insert ตามลำดับโดยไม่เก็บ step คืนลำดับช่องที่ลองและ probe length ของแต่ละตัว */
export function openBuild(cfg: Cfg, keys: number[]) {
  const table: Cell[] = Array(cfg.N).fill(null);
  const seqs: number[][] = [], probes: number[] = [];
  for (const k of keys) {
    const seq: number[] = [];
    for (let i = 0; i < cfg.N; i++) {
      const j = probeIndex(cfg, k, i);
      seq.push(j);
      if (table[j] === null) { table[j] = k; break; }
    }
    seqs.push(seq); probes.push(seq.length);
    if (table.indexOf(k) < 0) probes[probes.length - 1] = Infinity; // overflow
  }
  return { table, seqs, probes };
}

export function openSearch(cfg: Cfg, table: Cell[], k: number): { index: number | null; probes: number } {
  let probes = 0;
  for (let i = 0; i < cfg.N; i++) {
    const j = probeIndex(cfg, k, i);
    probes++;
    if (table[j] === k) return { index: j, probes };
    if (table[j] === null) break;
  }
  return { index: null, probes };
}

/** separate chaining: ใส่ที่หัวรายการ (ตามภาพสไลด์หน้า 16 ที่ช่อง 5 เป็น 31 → 44 → 18) */
export function chainBuild(N: number, keys: number[]): number[][] {
  const t: number[][] = Array.from({ length: N }, () => []);
  for (const k of keys) t[hashOf(k, N)].unshift(k);
  return t;
}

export function chainRun(N: number, ops: Op[], start?: number[][]): Step<HS>[] {
  const chains = (start ?? Array.from({ length: N }, () => [] as number[])).map((c) => [...c]);
  const out: Step<HS>[] = [];
  const snap = (code: keyof typeof hashCode, line: number, vars: Step<HS>["vars"], focus: number[], explain: string) =>
    out.push({ code, line, depth: 0, state: { table: [], chains: chains.map((c) => [...c]), hi: focus }, vars: { ...vars }, focus, explain });
  for (const { op, k } of ops) {
    const ins = op === "insert";
    const code = ins ? "chainInsert" : "chainSearch";
    const j = hashOf(k, N);
    const v: Step<HS>["vars"] = { key: k, op, j };
    snap(code, 0, v, [], `${ins ? "insert" : "search"} ${k}`);
    snap(code, 1, v, [j], `j = ${k} mod ${N} = ${j}`);
    if (ins) {
      chains[j].unshift(k);
      snap(code, 2, v, [j], `ใส่ ${k} ที่หัวรายการของช่อง ${j}`);
      snap(code, 3, v, [j], `return ${j}`);
    } else {
      const at = chains[j].indexOf(k);
      const cmp = at < 0 ? chains[j].length : at + 1;
      snap(code, 2, { ...v, compare: cmp }, [j], `เดินรายการช่อง ${j}: [${chains[j].join(", ") || "ว่าง"}]`);
      if (at >= 0) snap(code, 3, { ...v, compare: cmp, found: 1 }, [j], `เจอหลังเทียบ ${cmp} ตัว`);
      else snap(code, 4, { ...v, compare: cmp, found: 0 }, [j], `ไม่เจอ เทียบ ${cmp} ตัว`);
    }
  }
  return out;
}

// ---- สูตรค่าเฉลี่ยจำนวน probe (สไลด์หน้า 30-31) ----
export type Scheme = Method | "chaining";
export function avgProbes(s: Scheme, L: number, found: boolean): number {
  switch (s) {
    case "chaining": return found ? 1 + L / 2 : 1 + L;
    case "linear": return found ? 0.5 + 1 / (2 * (1 - L)) : 0.5 + 1 / (2 * (1 - L) ** 2);
    default: return found ? (1 / L) * Math.log(1 / (1 - L)) : 1 / (1 - L); // quadratic และ double hashing ใช้สูตรเดียวกัน
  }
}
/** หา L ที่ทำให้ค่าเฉลี่ยตามสูตรเท่ากับ target (ค่าเฉลี่ยเพิ่มตาม L จึงหาด้วย bisection; chaining ไม่จำกัด L < 1) */
export function loadFor(s: Scheme, found: boolean, target: number): number {
  let lo = 1e-9, hi = s === "chaining" ? 1e6 : 1 - 1e-12;
  for (let n = 0; n < 200; n++) { const mid = (lo + hi) / 2; if (avgProbes(s, mid, found) < target) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}

export function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}
/** ขนาดตารางจาก L = n/N: N ≥ n/L แล้วเลือกจำนวนเฉพาะ (Hw08 ข้อ 2ก: 15 → 17, ตัวอย่างออกแบบ: 16 → 17) ถ้า N ที่คำนวณเป็นจำนวนเฉพาะอยู่แล้วใช้ตัวนั้น */
export function designN(n: number, L: number): number {
  let N = Math.ceil(n / L - 1e-9);
  while (!isPrime(N)) N++;
  return N;
}

// ---- ตัวอย่างหน้า 10-13: แปลงคำเป็นตัวเลข ----
const code = (ch: string) => ch.charCodeAt(0) - 96; // a = 1 ... z = 26, ช่องว่าง = 0
/** Scheme 1 (หน้า 9): บวกค่าของตัวอักษร */
export const wordSum = (w: string) => [...w].reduce((s, ch) => s + code(ch), 0);
/** Scheme 2 (หน้า 12): อ่านคำเป็นเลขฐาน 27 (คำ 10 ตัวไม่เกิน 27^10 ≈ 2×10^14 จึงอยู่ในช่วงจำนวนเต็มแม่นของ number) */
export const wordBase27 = (w: string) => [...w].reduce((s, ch) => s * 27 + code(ch), 0);

/** จำนวน key ที่ชนกับช่องของตัวเอง: key ที่อยู่ช่องเดียวกับ key อื่นอย่างน้อยหนึ่งตัว และขนาดช่องที่ใช้จริง (หน้า 6) */
export function spread(keys: number[], N: number) {
  const cnt = new Map<number, number>();
  for (const k of keys) cnt.set(hashOf(k, N), (cnt.get(hashOf(k, N)) ?? 0) + 1);
  const buckets = Array.from({ length: N }, (_, j) => cnt.get(j) ?? 0);
  return { buckets, used: cnt.size, worst: Math.max(...buckets), colliding: keys.filter((k) => cnt.get(hashOf(k, N))! > 1).length };
}
