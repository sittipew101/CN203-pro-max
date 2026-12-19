import type { Step } from "./step";

export type Cell = number | null;
export interface Row {
  label: string;
  cells: Cell[];
  tags?: (string | null)[];
}
export interface SortState {
  rows: Row[];
  buckets?: string[][];
  ptrs: Record<string, number>; // ชื่อตัวชี้ → index ใน row แรก
  range?: [number, number]; // ช่วง [lo, hi] ที่กำลังทำงาน
  bucket?: number; // bucket ที่กำลังทำงาน (bucket sort)
}
export interface Item {
  k: number;
  t?: string;
}
export type SortStep = Step<SortState>;

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

function row(label: string, items: Item[], withTags: boolean, len = items.length): Row {
  const cells: Cell[] = Array.from({ length: len }, (_, i) => (items[i] ? items[i].k : null));
  const r: Row = { label, cells };
  if (withTags) r.tags = Array.from({ length: len }, (_, i) => (items[i] ? (items[i].t ?? null) : null));
  return r;
}

function recorder() {
  const steps: SortStep[] = [];
  return {
    steps,
    push(code: string, line: number, depth: number, state: SortState, vars: Record<string, string | number>, focus: (string | number)[], explain: string) {
      steps.push({ code, line, depth, state: clone(state), vars: { ...vars }, focus: [...focus], explain });
    },
  };
}

const toItems = (keys: number[], tags?: string[]): Item[] => keys.map((k, i) => ({ k, t: tags?.[i] }));

// ---------- mergesort ----------
export function mergeSort(keys: number[], tags?: string[]): SortStep[] {
  const A = toItems(keys, tags);
  const wt = !!tags;
  const R = recorder();
  let cmp = 0;
  const S = (ptrs: Record<string, number> = {}, range?: [number, number], temp?: Item[]): SortState => ({
    rows: temp ? [row("A", A, wt), row("temp", temp, wt, A.length)] : [row("A", A, wt)],
    ptrs,
    range,
  });
  R.push("mergeSort", 0, 0, S(), { cmp }, [], `เรียง ${A.length} ตัวด้วย mergeSort(A, 0, ${A.length - 1})`);

  const merge = (p0: number, r0: number, s: number, d: number) => {
    let p = p0, r = r0;
    const start = p0, q = r0 - 1;
    const temp: Item[] = [];
    const v = () => ({ p, q, r, s, j: temp.length, cmp });
    R.push("merge", 3, d, S({ p, q, r, s }, [start, s], temp), v(), [p, r], `merge ช่วง ${start}..${s}: ซ้าย ${start}..${q} ขวา ${r}..${s}`);
    while (p <= q && r <= s) {
      cmp++;
      const left = A[p].k < A[r].k;
      R.push("merge", 5, d, S({ p, q, r, s }, [start, s], temp), v(), [p, r], `เทียบ A[${p}] = ${A[p].k} กับ A[${r}] = ${A[r].k} (ครั้งที่ ${cmp}) ${left ? "ซ้ายน้อยกว่า" : "ซ้ายไม่น้อยกว่า (เท่ากันก็เอาขวา)"}`);
      if (left) { temp.push(A[p]); p++; } else { temp.push(A[r]); r++; }
      R.push("merge", left ? 6 : 8, d, S({ p, q, r, s }, [start, s], temp), v(), [left ? p - 1 : r - 1], `ใส่ ${temp[temp.length - 1].k} ลง temp`);
    }
    while (p <= q) { temp.push(A[p]); p++; R.push("merge", 10, d, S({ p, q, r, s }, [start, s], temp), v(), [p - 1], `ขวาหมดก่อน ย้าย ${temp[temp.length - 1].k} จากซ้ายลง temp`); }
    while (r <= s) { temp.push(A[r]); r++; R.push("merge", 12, d, S({ p, q, r, s }, [start, s], temp), v(), [r - 1], `ซ้ายหมดก่อน ย้าย ${temp[temp.length - 1].k} จากขวาลง temp`); }
    for (let j = 0; j < temp.length; j++) A[start + j] = temp[j];
    R.push("merge", 15, d, S({}, [start, s], temp), v(), [], `คัดลอก temp กลับ A[${start}..${s}]`);
  };

  const rec = (lo: number, hi: number, d: number) => {
    R.push("mergeSort", 1, d, S({}, [lo, hi]), { lowerbound: lo, upperbound: hi, cmp }, [], `mergeSort(A, ${lo}, ${hi})`);
    if (lo === hi) { R.push("mergeSort", 2, d, S({}, [lo, hi]), { lowerbound: lo, upperbound: hi, cmp }, [lo], "เหลือตัวเดียว เรียงแล้ว return"); return; }
    const mid = Math.floor((lo + hi) / 2);
    R.push("mergeSort", 4, d, S({ mid }, [lo, hi]), { lowerbound: lo, upperbound: hi, mid, cmp }, [mid], `mid = ${mid}`);
    rec(lo, mid, d + 1);
    rec(mid + 1, hi, d + 1);
    R.push("mergeSort", 7, d, S({ mid }, [lo, hi]), { lowerbound: lo, upperbound: hi, mid, cmp }, [], `สองซีกเรียงแล้ว เรียก merge(A, ${lo}, ${mid + 1}, ${hi})`);
    merge(lo, mid + 1, hi, d + 1);
  };
  if (A.length > 0) rec(0, A.length - 1, 0);
  return R.steps;
}

// จำนวนการเทียบน้อยสุด/มากสุดของ mergesort n ตัว (merge ซ้าย a ตัว ขวา b ตัว: min(a,b) ถึง a+b−1)
export function mergeBounds(n: number): [number, number] {
  if (n <= 1) return [0, 0];
  const a = Math.ceil(n / 2), b = Math.floor(n / 2); // mid = floor((lo+hi)/2) ซ้ายได้ ceil
  const [l1, l2] = mergeBounds(a), [r1, r2] = mergeBounds(b);
  return [l1 + r1 + Math.min(a, b), l2 + r2 + a + b - 1];
}

// ---------- quicksort ----------
interface QCtx { A: Item[]; cmp: number; R: ReturnType<typeof recorder> | null; wt: boolean }
function partition(c: QCtx, p: number, r: number, d: number): number {
  const { A } = c;
  const S = (ptrs: Record<string, number>): SortState => ({ rows: [row("A", A, c.wt)], ptrs, range: [p, r] });
  const x = A[r].k;
  let i = p - 1;
  const v = (j?: number): Record<string, string | number> => ({ p, r, x, i, ...(j === undefined ? {} : { j }), cmp: c.cmp });
  c.R?.push("partition", 1, d, S({ r }), v(), [r], `เลือก A[${r}] = ${x} เป็น pivot (x)`);
  c.R?.push("partition", 2, d, S({ i, r }), v(), [], `i = ${i} (อยู่ก่อนช่วงแรก)`);
  for (let j = p; j < r; j++) {
    c.cmp++;
    const le = A[j].k <= x;
    c.R?.push("partition", 4, d, S({ i, j, r }), v(j), [j], `A[${j}] = ${A[j].k} ${le ? "≤" : ">"} ${x} (เทียบครั้งที่ ${c.cmp})`);
    if (le) {
      i++;
      [A[i], A[j]] = [A[j], A[i]];
      c.R?.push("partition", 6, d, S({ i, j, r }), v(j), [i, j], i === j ? `i++ เป็น ${i} swap ตัวเองกับตัวเอง` : `i++ เป็น ${i} แล้ว swap A[${i}] กับ A[${j}]`);
    }
  }
  [A[i + 1], A[r]] = [A[r], A[i + 1]];
  c.R?.push("partition", 7, d, S({ i, r }), v(), [i + 1, r], `swap A[${i + 1}] กับ A[${r}] pivot ไปอยู่ที่ index ${i + 1}`);
  c.R?.push("partition", 8, d, S({ q: i + 1 }), v(), [i + 1], `return ${i + 1}`);
  return i + 1;
}

export function partitionRun(arr: number[]): { arr: number[]; q: number; cmp: number } {
  const c: QCtx = { A: toItems(arr), cmp: 0, R: null, wt: false };
  const q = c.A.length ? partition(c, 0, c.A.length - 1, 0) : -1;
  return { arr: c.A.map((x) => x.k), q, cmp: c.cmp };
}

export function quickSort(keys: number[], tags?: string[]): SortStep[] {
  const R = recorder();
  const c: QCtx = { A: toItems(keys, tags), cmp: 0, R, wt: !!tags };
  const S = (range?: [number, number], ptrs: Record<string, number> = {}): SortState => ({ rows: [row("A", c.A, c.wt)], ptrs, range });
  R.push("quickSort", 0, 0, S(), { cmp: 0 }, [], `เรียง ${keys.length} ตัวด้วย quickSort(A, 0, ${keys.length - 1})`);
  const rec = (p: number, r: number, d: number) => {
    R.push("quickSort", 1, d, S([p, r]), { p, r, cmp: c.cmp }, [], `quickSort(A, ${p}, ${r})`);
    if (p < r) {
      const q = partition(c, p, r, d + 1);
      R.push("quickSort", 2, d, S([p, r], { q }), { p, r, q, cmp: c.cmp }, [q], `q = ${q} pivot อยู่ที่ตำแหน่งสุดท้ายแล้ว`);
      rec(p, q - 1, d + 1);
      rec(q + 1, r, d + 1);
    } else {
      R.push("quickSort", 6, d, S([p, r]), { p, r, cmp: c.cmp }, [], "เหลือ 0 หรือ 1 ตัว return");
    }
  };
  if (c.A.length > 0) rec(0, c.A.length - 1, 0);
  return R.steps;
}

// เทียบ A[j] กับ pivot ใน partition ช่วงยาว n ตัว = n−1 ครั้ง ไม่ว่า pivot เป็นตัวไหน
// เลือกขนาดซ้าย k ได้ 0..n−1 (pivot อยู่ตำแหน่งสุดท้ายใน input จึงจัดอันดับ pivot ได้ทุกแบบ)
function quickExtreme(n: number, pick: (a: number, b: number) => number): number {
  const memo: number[] = [0, 0];
  for (let m = 2; m <= n; m++) {
    let best = pick === Math.max ? -Infinity : Infinity;
    for (let k = 0; k < m; k++) best = pick(best, memo[k] + memo[m - 1 - k]);
    memo[m] = m - 1 + best;
  }
  return n <= 1 ? 0 : memo[n];
}
export const quickWorst = (n: number) => quickExtreme(n, Math.max);
export const quickBest = (n: number) => quickExtreme(n, Math.min);

// ---------- counting sort ----------
export function countingSort(keys: number[], k: number, tags?: string[]): SortStep[] {
  const A = toItems(keys, tags);
  const wt = !!tags;
  const n = A.length;
  const R = recorder();
  const C: number[] = Array(k + 1).fill(0);
  const B: (Item | null)[] = Array(n).fill(null);
  const S = (ptrs: Record<string, number> = {}): SortState => ({
    rows: [row("A", A, wt), { label: "C", cells: [...C] }, row("B", B.map((b) => b ?? undefined) as Item[], wt, n)],
    ptrs,
  });
  R.push("countingSort", 0, 0, S(), { n, k }, [], `A มี ${n} ตัว key อยู่ในช่วง 0..${k}`);
  R.push("countingSort", 2, 0, S(), { n, k }, [], `ตั้ง C[0..${k}] = 0`);
  for (let j = 0; j < n; j++) {
    C[A[j].k]++;
    R.push("countingSort", 4, 0, S({ j }), { j: j + 1, n, k }, [j], `อ่าน A[${j + 1}] = ${A[j].k} บวก C[${A[j].k}] เป็น ${C[A[j].k]}`);
  }
  R.push("countingSort", 5, 0, S(), { n, k }, [], "C[i] ตอนนี้คือจำนวนตัวที่เท่ากับ i");
  for (let i = 1; i <= k; i++) {
    C[i] += C[i - 1];
    R.push("countingSort", 6, 0, S(), { i, n, k }, [i], `C[${i}] = C[${i}] + C[${i - 1}] = ${C[i]}`);
  }
  R.push("countingSort", 7, 0, S(), { n, k }, [], "C[i] ตอนนี้คือจำนวนตัวที่น้อยกว่าหรือเท่ากับ i เริ่มวางจากท้าย A เพื่อให้ stable");
  for (let j = n - 1; j >= 0; j--) {
    const key = A[j].k;
    B[C[key] - 1] = A[j];
    R.push("countingSort", 8, 0, S({ j }), { j: j + 1, n, k, "C[A[j]]": C[key] }, [j], `วาง ${key} ที่ B[${C[key]}]`);
    C[key]--;
    R.push("countingSort", 9, 0, S({ j }), { j: j + 1, n, k }, [j], `ลด C[${key}] เหลือ ${C[key]}`);
  }
  return R.steps;
}

// ---------- radix sort ----------
export function radixSort(keys: number[], d: number, base: number, tags?: string[]): SortStep[] {
  let A = toItems(keys, tags);
  const wt = !!tags;
  const R = recorder();
  const digit = (x: number, i: number) => Math.floor(x / base ** i) % base;
  const S = (i?: number): SortState => ({
    rows: i === undefined ? [row("A", A, wt)] : [row("A", A, wt), { label: `หลักที่ ${i}`, cells: A.map((a) => digit(a.k, i)) }],
    ptrs: {},
  });
  R.push("radixSort", 0, 0, S(), { d, r: base }, [], `${A.length} ตัว ${d} หลัก ฐาน ${base}`);
  for (let i = 0; i < d; i++) {
    R.push("radixSort", 1, 0, S(i), { i, d, r: base }, [], `รอบที่ ${i + 1}: ดูหลัก ${i} (0 = หลักน้อยสุด)`);
    A = A.map((a, idx) => ({ a, idx })).sort((x, y) => digit(x.a.k, i) - digit(y.a.k, i) || x.idx - y.idx).map((x) => x.a);
    R.push("radixSort", 2, 0, S(i), { i, d, r: base }, [], `เรียงตามหลัก ${i} ด้วย stable sort (stable sort ตามหลักนี้)`);
  }
  return R.steps;
}

// ---------- bucket sort ----------
export function bucketSort(items: Item[], k: number): SortStep[] {
  const R = recorder();
  const A: Item[] = items.map((x) => ({ ...x }));
  const n = A.length;
  const B: string[][] = Array.from({ length: k }, () => []);
  const out: Item[] = [];
  // ก่อนเริ่มเอากลับ A แสดงต้นฉบับ พอเริ่มเอากลับแสดงเฉพาะที่ใส่คืนแล้ว
  let phase: "fill" | "drain" = "fill";
  const show = (ptrs: Record<string, number> = {}, bucket?: number): SortState => (phase === "fill" ? { rows: [row("A", A, true)], buckets: B.map((b) => [...b]), ptrs, bucket } : { rows: [row("A", out, true, n)], buckets: B.map((b) => [...b]), ptrs, bucket });
  const lab = (x: Item) => `${x.k},${x.t ?? ""}`;
  R.push("bucketSort", 0, 0, show(), { n, k }, [], `A มี ${n} ตัว key อยู่ในช่วง 0..${k - 1}`);
  R.push("bucketSort", 1, 0, show(), { n, k }, [], `สร้าง linked list B[0..${k - 1}] ว่าง ๆ`);
  for (let i = 0; i < n; i++) {
    B[A[i].k].push(lab(A[i]));
    R.push("bucketSort", 3, 0, show({ i }, A[i].k), { i, n, k }, [i], `ต่อ ${lab(A[i])} ท้าย B[${A[i].k}] (ต่อท้ายเสมอ ลำดับเดิมเลยไม่สลับ)`);
  }
  R.push("bucketSort", 4, 0, show(), { n, k }, [], "ใส่ครบแล้ว เริ่มไล่ bucket จาก 0");
  phase = "drain";
  const queue: Item[][] = Array.from({ length: k }, () => []);
  A.forEach((a) => queue[a.k].push(a));
  for (let j = 0; j < k; j++) {
    if (!queue[j].length) continue;
    const from = out.length;
    while (queue[j].length) { out.push(queue[j].shift()!); B[j].shift(); }
    // focus = ช่องของ A ที่เพิ่งได้ค่า ไม่ใช่เลข bucket
    R.push("bucketSort", 5, 0, show({}, j), { j, n, k }, out.slice(from).map((_, d) => from + d), `ดึงทุกตัวจาก B[${j}] ใส่ A ต่อจากเดิม`);
  }
  return R.steps;
}

// ---------- lower bound ----------
export function decisionBound(n: number): number {
  let s = 0;
  for (let i = 2; i <= n; i++) s += Math.log2(i);
  return Math.max(0, Math.ceil(s - 1e-9));
}
