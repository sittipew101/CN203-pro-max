import type { Step } from "./step";
import { btreeCode, type BCode } from "./btreeCode";

export { btreeCode };
export type { BCode };

// B-tree ตาม CN203-Lec03C หน้า 3-45 (search, create, split, insert แบบ single pass) และ
// CN203-Lec03C-Pseudocode-B-Tree-Delete (delete ทั้งหมด) minimum degree t รับเป็นพารามิเตอร์
// เลขบรรทัดใน Step.line ตรงกับ listing ใน btreeCode.ts (delete ตรงกับเลขใน PDF)

export type Key = string | number;
/** ใบ = kids ว่าง (leaf[x]), n[x] = keys.length */
export interface BN { id: number; keys: Key[]; kids: BN[] }
export interface SB {
  root: BN | null;
  t: number;
  /** node ที่กำลังพิจารณา */
  hi: number[];
  /** node ที่เล็กเกินไป (t-1 key ที่ต้องแก้) หรือยังเป็น node ว่างชั่วคราว */
  bad: number[];
  mark?: Key;
}
/** รูปแบบเขียนต้นไม้ในเทสต์และ preset: [keys, ...kids] */
export type BSpec = [Key[], ...BSpec[]];

let nextId = 1;
const mk = (keys: Key[], kids: BN[] = []): BN => ({ id: nextId++, keys, kids });
export function bBuild(spec: BSpec | null): BN | null {
  if (!spec) return null;
  const [keys, ...kids] = spec;
  return mk([...keys], kids.map((k) => bBuild(k)!));
}
export const bShape = (t: BN | null): BSpec | null => (t ? ([t.keys, ...t.kids.map((k) => bShape(k)!)] as BSpec) : null);
const clone = (t: BN | null): BN | null => (t ? { id: t.id, keys: [...t.keys], kids: t.kids.map((k) => clone(k)!) } : null);
export const bFinal = (steps: Step<SB>[]): BN | null => (steps.length ? steps[steps.length - 1].state.root : null);
export const bHeight = (t: BN | null): number => (!t ? -1 : t.kids.length ? 1 + bHeight(t.kids[0]) : 0);
export const bCountKeys = (t: BN | null): number => (t ? t.keys.length + t.kids.reduce((s, k) => s + bCountKeys(k), 0) : 0);
export const bInorder = (t: BN | null): Key[] => (t ? [...t.keys.flatMap((k, i) => [...(t.kids[i] ? bInorder(t.kids[i]) : []), k]), ...(t.kids[t.keys.length] ? bInorder(t.kids[t.keys.length]) : [])] : []);
export const bNodes = (t: BN | null): BN[] => (t ? [t, ...t.kids.flatMap(bNodes)] : []);

export const cmp = (a: Key, b: Key): number => (typeof a === "number" && typeof b === "number" ? a - b : a < b ? -1 : a > b ? 1 : 0);
const KEYS = (n: BN | undefined) => (n ? (n.keys.length ? n.keys.join(" ") : "ว่าง") : "-");

/** เหตุที่ไม่ใช่ B-tree ที่ minimum degree t (null = ถูกต้อง) ตามนิยามหน้า 3-6 */
export function bWhyInvalid(root: BN | null, t: number): string | null {
  if (!root) return null;
  let leafDepth = -1;
  let why: string | null = null;
  const go = (n: BN, lo: Key | null, hi: Key | null, d: number, isRoot: boolean) => {
    if (why) return;
    const label = `node (${KEYS(n)})`;
    if (n.keys.length < (isRoot ? 1 : t - 1)) { why = isRoot ? `root ต้องมี key อย่างน้อย 1 ตัว` : `${label} มี ${n.keys.length} key น้อยกว่า t-1 = ${t - 1}`; return; }
    if (n.keys.length > 2 * t - 1) { why = `${label} มี ${n.keys.length} key มากกว่า 2t-1 = ${2 * t - 1}`; return; }
    for (let i = 0; i < n.keys.length; i++) {
      if (i && cmp(n.keys[i], n.keys[i - 1]) <= 0) { why = `key ใน ${label} ไม่เรียงจากน้อยไปมาก`; return; }
      if ((lo !== null && cmp(n.keys[i], lo) <= 0) || (hi !== null && cmp(n.keys[i], hi) >= 0)) { why = `key ${n.keys[i]} ใน ${label} อยู่นอกช่วงที่พ่อกำหนด`; return; }
    }
    if (!n.kids.length) {
      if (leafDepth < 0) leafDepth = d;
      else if (leafDepth !== d) why = `ใบอยู่คนละชั้น (ชั้น ${leafDepth} กับ ${d}) ใบทุกใบต้องลึกเท่ากัน`;
      return;
    }
    if (n.kids.length !== n.keys.length + 1) { why = `${label} มี ${n.keys.length} key ต้องมีลูก ${n.keys.length + 1} ตัว แต่มี ${n.kids.length}`; return; }
    n.kids.forEach((c, i) => go(c, i ? n.keys[i - 1] : lo, i < n.keys.length ? n.keys[i] : hi, d + 1, false));
  };
  go(root, null, null, 0, true);
  return why;
}
export const bValid = (root: BN | null, t: number): boolean => bWhyInvalid(root, t) === null;

class Run {
  steps: Step<SB>[] = [];
  root: BN | null;
  read = 0;
  write = 0;
  found: 0 | 1 = 0;
  constructor(root: BN | null, public t: number, public mark?: Key) { this.root = clone(root); }
  snap(code: BCode, line: number, depth: number, explain: string, o: { hi?: (BN | undefined)[]; bad?: (BN | undefined)[]; vars?: Record<string, string | number> } = {}) {
    const ids = (a?: (BN | undefined)[]) => (a ?? []).filter((x): x is BN => !!x).map((x) => x.id);
    this.steps.push({ code, line, depth, state: { root: clone(this.root), t: this.t, hi: ids(o.hi), bad: ids(o.bad), mark: this.mark }, vars: { read: this.read, write: this.write, ...(o.vars ?? {}) }, focus: ids(o.hi), explain });
  }
  rd(n: BN | undefined) { if (n) this.read++; }
}

/** i แรก (0-based) ที่ key[i] ≥ k */
const lowerIdx = (n: BN, k: Key) => { let i = 0; while (i < n.keys.length && cmp(k, n.keys[i]) > 0) i++; return i; };
const hasKey = (root: BN | null, k: Key): boolean => { let x = root; while (x) { const i = lowerIdx(x, k); if (i < x.keys.length && cmp(x.keys[i], k) === 0) return true; x = x.kids[i]; } return false; };

// ---------- search (หน้า 15) ----------
export function bSearch(root: BN | null, t: number, k: Key): Step<SB>[] {
  const r = new Run(root, t, k);
  if (!r.root) { r.snap("search", 0, 0, "ต้นไม้ว่าง ไม่มี node ให้ค้น", { vars: { found: 0 } }); return r.steps; }
  let x: BN = r.root;
  let d = 0;
  r.snap("search", 1, 0, `เรียก B-Tree-Search(root[T], ${k}) เริ่มที่ root (${KEYS(x)}) root อยู่ใน memory แล้ว จึงไม่นับ disk-read`, { hi: [x] });
  for (;;) {
    const i = lowerIdx(x, k);
    r.snap("search", 3, d, i < x.keys.length ? `เลื่อน i ไปตราบที่ ${k} > key_i: หยุดที่ i = ${i + 1} (key_${i + 1} = ${x.keys[i]})` : `${k} มากกว่าทุก key ใน (${KEYS(x)}) i เลื่อนไปจน i = n[x] + 1`, { hi: [x] });
    if (i < x.keys.length && cmp(x.keys[i], k) === 0) { r.snap("search", 5, d, `${k} == key_${i + 1}[x] เจอแล้ว คืน (x, ${i + 1}) search สำเร็จ`, { hi: [x], vars: { found: 1 } }); return r.steps; }
    if (!x.kids.length) { r.snap("search", 7, d, `x เป็นใบ (${KEYS(x)}) ไม่มี subtree ให้ลงต่อ ไม่เจอ ${k} คืน null`, { hi: [x], vars: { found: 0 } }); return r.steps; }
    const c = x.kids[i];
    r.rd(c);
    r.snap("search", 9, d, `ไม่เจอใน x จึงอ่านลูกตัวที่ ${i + 1} จากดิสก์ (disk-read ครั้งที่ ${r.read})`, { hi: [x, c] });
    x = c; d++;
    r.snap("search", 10, d, `เรียก B-Tree-Search(c_${i + 1}[x], ${k}) ซ้อนลงมา ตอนนี้ x = (${KEYS(x)})`, { hi: [x] });
  }
}

// ---------- create (หน้า 17) ----------
function create(r: Run, depth: number) {
  r.root = mk([]);
  r.write++;
  r.snap("create", 5, depth, "B-Tree-Create: สร้าง root เป็นใบที่ n[x] = 0 แล้ว disk-write", { hi: [r.root], vars: { create: 1 } });
}

// ---------- split-child (หน้า 20) ----------
function parentOf(r: Run, n: BN): BN | null {
  const go = (p: BN): BN | null => { if (p.kids.includes(n)) return p; for (const c of p.kids) { const q = go(c); if (q) return q; } return null; };
  return r.root && r.root !== n ? go(r.root) : null;
}
/** x = พ่อ, i = ลำดับลูก (1-based), y = x.kids[i-1] ที่เต็ม (2t-1 key) */
function splitChild(r: Run, x: BN, i: number, y: BN, depth: number): BN {
  const t = r.t;
  const median = y.keys[t - 1];
  const z = mk(y.keys.slice(t), y.kids.slice(t));
  y.keys = y.keys.slice(0, t - 1);
  y.kids = y.kids.slice(0, y.kids.length ? t : 0);
  x.keys.splice(i - 1, 0, median);
  x.kids.splice(i, 0, z);
  r.write += 3;
  r.snap("splitChild", 21, depth, `split: key กลาง (${median}) ขึ้นไปที่ x, ${y.keys.length ? y.keys.join(" ") : "-"} อยู่ใน y, ${z.keys.join(" ")} ย้ายไป node ใหม่ z (t-1 = ${t - 1} key ทั้งคู่) แล้ว disk-write y, z, x`, { hi: [y, z, x], vars: { up: median } });
  return z;
}

// ---------- insert (หน้า 24-25) ----------
export function bInsert(root: BN | null, t: number, k: Key): Step<SB>[] {
  const r = new Run(root, t, k);
  if (hasKey(r.root, k)) {
    r.snap("insert", 0, 0, `${k} มีอยู่ใน B-tree แล้ว สไลด์ไม่ได้พูดถึง key ซ้ำ เราจึงไม่เพิ่มซ้ำ (ข้อกำหนดของเรา)`);
    return r.steps;
  }
  if (!r.root) {
    r.snap("insert", 1, 0, "ต้นไม้ว่าง ต้องสร้าง root ก่อนด้วย B-Tree-Create");
    create(r, 1);
  }
  const R = r.root!;
  r.snap("insert", 1, 0, `r ← root[T] = (${KEYS(R)}) ใส่ ${k}`, { hi: [R] });
  if (R.keys.length < 2 * t - 1) {
    r.snap("insert", 2, 0, `n[r] = ${R.keys.length} < 2t-1 = ${2 * t - 1} root ยังไม่เต็ม`, { hi: [R] });
    insertNonfull(r, R, k, 1);
    return r.steps;
  }
  r.snap("insert", 4, 0, `n[r] = ${R.keys.length} = 2t-1 root เต็ม ต้อง split ก่อน ความสูงของต้นไม้จะเพิ่ม 1`, { hi: [R], bad: [R] });
  const s = mk([], [R]);
  r.root = s;
  r.snap("insert", 10, 0, "สร้าง root ใหม่ s ที่ยังไม่มี key มี r เป็นลูกตัวแรก แล้วเรียก B-Tree-Split-Child(s, 1, r)", { hi: [s, R], bad: [s] });
  splitChild(r, s, 1, R, 1);
  r.snap("insert", 11, 0, "root ใหม่ไม่เต็มแล้ว เรียก B-Tree-Insert-Nonfull(s, k)", { hi: [s] });
  insertNonfull(r, s, k, 1);
  return r.steps;
}

function insertNonfull(r: Run, x: BN, k: Key, d: number): void {
  const t = r.t;
  r.snap("insertNonfull", 1, d, `B-Tree-Insert-Nonfull(x = (${KEYS(x)}), ${k}) i ← n[x] = ${x.keys.length}`, { hi: [x] });
  if (x.kids.length) {
    r.snap("insertNonfull", 2, d, "x เป็น internal node ต้องหาว่าจะลงลูกตัวไหน", { hi: [x] });
    let i = lowerIdx(x, k) + 1;
    r.snap("insertNonfull", 5, d, `${k} อยู่ระหว่าง key ของ x จึงต้องลงลูกตัวที่ i = ${i}`, { hi: [x, x.kids[i - 1]] });
    const c = x.kids[i - 1];
    r.rd(c);
    r.snap("insertNonfull", 6, d, `disk-read(c_${i}[x]) = (${KEYS(c)}) (ครั้งที่ ${r.read})`, { hi: [x, c] });
    if (c.keys.length === 2 * t - 1) {
      r.snap("insertNonfull", 7, d, `n[c_${i}[x]] = ${c.keys.length} = 2t-1 ลูกเต็ม ต้อง split ก่อนลงไป ไม่งั้น key ที่ดันขึ้นมาอาจไม่มีที่ใส่`, { hi: [x, c], bad: [c] });
      splitChild(r, x, i, c, d + 1);
      const med = x.keys[i - 1];
      if (cmp(k, med) > 0) { i++; r.snap("insertNonfull", 10, d, `${k} > key_${i - 1}[x] = ${med} (key ที่เพิ่งขึ้นมา) จึงลงฝั่งขวา i ← i + 1 = ${i}`, { hi: [x, x.kids[i - 1]] }); }
      else r.snap("insertNonfull", 9, d, `${k} < ${med} (key ที่เพิ่งขึ้นมา) อยู่ฝั่งซ้าย i ยังเป็น ${i}`, { hi: [x, x.kids[i - 1]] });
    } else r.snap("insertNonfull", 7, d, `n[c_${i}[x]] = ${c.keys.length} < 2t-1 = ${2 * t - 1} ลูกไม่เต็ม ลงไปได้เลย`, { hi: [x, c] });
    r.snap("insertNonfull", 11, d, `เรียก B-Tree-Insert-Nonfull(c_${i}[x], ${k}) ซ้อนลงไป`, { hi: [x.kids[i - 1]] });
    insertNonfull(r, x.kids[i - 1], k, d + 1);
    return;
  }
  r.snap("insertNonfull", 12, d, "x เป็นใบและไม่เต็ม (เพราะ split ก่อนลงมาตลอดทาง) ใส่ key ได้เลย", { hi: [x] });
  const i = lowerIdx(x, k);
  x.keys.splice(i, 0, k);
  r.write++;
  r.snap("insertNonfull", 18, d, `เลื่อน key ที่มากกว่า ${k} ไปทางขวา ใส่ ${k} ที่ตำแหน่ง ${i + 1} n[x] ← ${x.keys.length} แล้ว disk-write(x)`, { hi: [x] });
}

// ---------- delete (PDF) ----------
const sib = (x: BN, i: number) => x.kids[i - 1]; // c_i[x] (i เริ่ม 1)

function keyFromLeft(r: Run, x: BN, i: number, y: BN, z: BN, d: number, why: string) {
  z.keys.unshift(x.keys[i - 1]);
  x.keys[i - 1] = y.keys.pop()!;
  if (y.kids.length) z.kids.unshift(y.kids.pop()!);
  r.write += 3;
  r.snap("keyFromLeft", 14, d, `${why}: key_${i}[x] ลงไปเป็น key แรกของ z, key สุดท้ายของ y ขึ้นมาแทนที่ใน x ตอนนี้ y = (${KEYS(y)}), z = (${KEYS(z)})`, { hi: [x, y, z] });
}
/** PDF บรรทัด 4 เขียน c_{n[y]+1}[y] ← c_1[z] ก่อนเพิ่ม n[y] ตัวเล่นทำตามความหมาย: ลูกตัวแรกของ z ไปต่อท้ายลูกของ y */
function keyFromRight(r: Run, x: BN, i: number, y: BN, z: BN, d: number, why: string) {
  y.keys.push(x.keys[i - 1]);
  x.keys[i - 1] = z.keys.shift()!;
  if (z.kids.length) y.kids.push(z.kids.shift()!);
  r.write += 3;
  r.snap("keyFromRight", 14, d, `${why}: key_${i}[x] ลงไปต่อท้าย y, key แรกของ z ขึ้นมาแทนที่ใน x ตอนนี้ y = (${KEYS(y)}), z = (${KEYS(z)})`, { hi: [x, y, z] });
}
function joinNodes(r: Run, x: BN, i: number, y: BN, z: BN, d: number, why: string) {
  y.keys.push(x.keys[i - 1], ...z.keys);
  y.kids.push(...z.kids);
  x.keys.splice(i - 1, 1);
  x.kids.splice(i, 1);
  r.write += 2;
  r.snap("joinNodes", 16, d, `${why}: รวม y + key_${i}[x] + z เป็น node เดียว (${KEYS(y)}) ที่มี 2t-1 = ${2 * r.t - 1} key แล้ว disk-free(z)`, { hi: [x, y] });
}
function keyDel(r: Run, x: BN, i: number, d: number) {
  const k = x.keys[i - 1];
  x.keys.splice(i - 1, 1);
  r.snap("keydel", 3, d, `ลบ key_${i}[x] = ${k} ออกจากใบ n[x] ← ${x.keys.length}`, { hi: [x] });
}

function delPred(r: Run, x: BN, i: number, y: BN, d: number): void {
  const t = r.t;
  const kk = x.keys[i - 1];
  r.snap("delPred", 1, d, `B-TREE-DEL-PRED(x, ${i}, y = (${KEYS(y)})) หา predecessor ของ ${kk} ในซับทรีของ y`, { hi: [x, y] });
  if (!y.kids.length) {
    const p = y.keys[y.keys.length - 1];
    x.keys[i - 1] = p;
    r.snap("delPred", 2, d, `y เป็นใบ: predecessor คือ key สุดท้าย ${p} ใส่แทน ${kk} ใน x`, { hi: [x, y] });
    keyDel(r, y, y.keys.length, d + 1);
    r.write += 2;
    r.snap("delPred", 5, d, `disk-write(x), disk-write(y) จบการลบ ${kk}`, { hi: [x, y] });
    return;
  }
  const n = y.keys.length;
  const last = y.kids[n], prev = y.kids[n - 1];
  r.rd(last);
  r.snap("delPred", 7, d, `y ไม่ใช่ใบ: disk-read ลูกตัวสุดท้ายของ y = (${KEYS(last)})`, { hi: [y, last] });
  if (last.keys.length > t - 1) {
    r.snap("delPred", 8, d, `ลูกตัวสุดท้ายมี ${last.keys.length} > t-1 key ลงต่อได้เลย`, { hi: [y, last] });
    r.snap("delPred", 9, d, "เรียก B-TREE-DEL-PRED ซ้อนลงไปที่ลูกตัวสุดท้าย", { hi: [last] });
    return delPred(r, x, i, last, d + 1);
  }
  r.rd(prev);
  r.snap("delPred", 11, d, `ลูกตัวสุดท้ายมีแค่ t-1 = ${t - 1} key (ถ้าลงไปจะขาด) disk-read ลูกตัวก่อนหน้า = (${KEYS(prev)})`, { hi: [y, last, prev], bad: [last] });
  if (prev.keys.length > t - 1) {
    r.snap("delPred", 12, d, `ตัวก่อนหน้ามี ${prev.keys.length} > t-1 key ขอยืมได้ (transfer)`, { hi: [y, prev, last], bad: [last] });
    keyFromLeft(r, y, n, prev, last, d + 1, "transfer จาก sibling ซ้าย");
    r.snap("delPred", 14, d, "เรียก B-TREE-DEL-PRED ต่อที่ลูกตัวสุดท้าย (ตอนนี้มี t key แล้ว)", { hi: [last] });
    return delPred(r, x, i, last, d + 1);
  }
  r.snap("delPred", 16, d, `ทั้งลูกตัวสุดท้ายและตัวก่อนหน้ามี t-1 key ต้อง fusion`, { hi: [y, prev, last], bad: [last, prev] });
  joinNodes(r, y, n, prev, last, d + 1, "fusion ของสองลูกสุดท้ายของ y");
  r.snap("delPred", 18, d, "เรียก B-TREE-DEL-PRED ต่อที่ node ที่รวมแล้ว", { hi: [prev] });
  return delPred(r, x, i, y.kids[y.keys.length], d + 1);
}

function delSucc(r: Run, x: BN, i: number, y: BN, d: number): void {
  const t = r.t;
  const kk = x.keys[i - 1];
  r.snap("delSucc", 1, d, `B-TREE-DEL-SUCC(x, ${i}, y = (${KEYS(y)})) หา successor ของ ${kk} ในซับทรีของ y`, { hi: [x, y] });
  if (!y.kids.length) {
    const s = y.keys[0];
    x.keys[i - 1] = s;
    r.snap("delSucc", 2, d, `y เป็นใบ: successor คือ key แรก ${s} ใส่แทน ${kk} ใน x`, { hi: [x, y] });
    keyDel(r, y, 1, d + 1);
    r.write += 2;
    r.snap("delSucc", 5, d, `disk-write(x), disk-write(y) จบการลบ ${kk}`, { hi: [x, y] });
    return;
  }
  const c1 = y.kids[0], c2 = y.kids[1];
  r.rd(c1);
  r.snap("delSucc", 7, d, `y ไม่ใช่ใบ: disk-read ลูกตัวแรกของ y = (${KEYS(c1)})`, { hi: [y, c1] });
  if (c1.keys.length > t - 1) {
    r.snap("delSucc", 8, d, `ลูกตัวแรกมี ${c1.keys.length} > t-1 key ลงต่อได้เลย`, { hi: [y, c1] });
    r.snap("delSucc", 9, d, "เรียก B-TREE-DEL-SUCC ซ้อนลงไปที่ลูกตัวแรก", { hi: [c1] });
    return delSucc(r, x, i, c1, d + 1);
  }
  r.rd(c2);
  r.snap("delSucc", 11, d, `ลูกตัวแรกมีแค่ t-1 = ${t - 1} key disk-read ลูกตัวที่สอง = (${KEYS(c2)})`, { hi: [y, c1, c2], bad: [c1] });
  if (c2.keys.length > t - 1) {
    r.snap("delSucc", 12, d, `ตัวที่สองมี ${c2.keys.length} > t-1 key ขอยืมได้ (transfer)`, { hi: [y, c1, c2], bad: [c1] });
    keyFromRight(r, y, 1, c1, c2, d + 1, "transfer จาก sibling ขวา");
    r.snap("delSucc", 14, d, "เรียก B-TREE-DEL-SUCC ต่อที่ลูกตัวแรก (ตอนนี้มี t key แล้ว)", { hi: [c1] });
    return delSucc(r, x, i, c1, d + 1);
  }
  r.snap("delSucc", 16, d, "ทั้งสองลูกแรกมี t-1 key ต้อง fusion", { hi: [y, c1, c2], bad: [c1, c2] });
  joinNodes(r, y, 1, c1, c2, d + 1, "fusion ของสองลูกแรกของ y");
  r.snap("delSucc", 18, d, "เรียก B-TREE-DEL-SUCC ต่อที่ node ที่รวมแล้ว", { hi: [c1] });
  return delSucc(r, x, i, y.kids[0], d + 1);
}

function delNonmin(r: Run, x: BN, k: Key, d: number): void {
  const t = r.t;
  r.snap("delNonmin", 1, d, `B-TREE-DEL-NONMIN(x = (${KEYS(x)}), ${k}) x มี ${x.keys.length} key${d > 1 || x !== r.root ? ` (รับประกันว่า ≥ t = ${t} ตอนลงมา)` : " (root ไม่ต้องมีครบ t)"}`, { hi: [x] });
  const idx = lowerIdx(x, k);
  let i = idx + 1;
  const found = idx < x.keys.length && cmp(x.keys[idx], k) === 0;
  r.snap("delNonmin", 3, d, found ? `หา key ในโหนด: ${k} == key_${i}[x] เจอที่ i = ${i}` : `หา key ในโหนด: ไม่มี ${k} ใน x, i = ${i} (ถ้ามี ${k} ต้องอยู่ใน c_${i}[x])`, { hi: [x], vars: { i } });
  if (found && !x.kids.length) {
    r.snap("delNonmin", 5, d, `${k} อยู่ในใบ x ลบออกด้วย B-TREE-KEYDEL`, { hi: [x], vars: { case: "leaf", i } });
    keyDel(r, x, i, d + 1);
    r.write++;
    r.found = 1;
    r.snap("delNonmin", 7, d, "disk-write(x) แล้ว return", { hi: [x], vars: { found: 1 } });
    return;
  }
  if (found) {
    const y = sib(x, i), z = sib(x, i + 1);
    r.found = 1;
    r.snap("delNonmin", 8, d, `${k} อยู่ใน internal node x ต้องเอา key จากใบมาแทน (3a/3b/3c)`, { hi: [x], vars: { i } });
    r.rd(y);
    r.snap("delNonmin", 9, d, `disk-read ลูกที่นำหน้า ${k} y = (${KEYS(y)})`, { hi: [x, y], vars: { i } });
    if (y.keys.length > t - 1) {
      r.snap("delNonmin", 10, d, `y มี ${y.keys.length} ≥ t key เอา predecessor มาแทน (กรณี 3a)`, { hi: [x, y], vars: { case: "3a", i } });
      r.snap("delNonmin", 11, d, "เรียก B-TREE-DEL-PRED", { hi: [x, y], vars: { case: "3a" } });
      delPred(r, x, i, y, d + 1);
      r.snap("delNonmin", 12, d, "return", { hi: [x], vars: { found: 1 } });
      return;
    }
    r.rd(z);
    r.snap("delNonmin", 13, d, `y มีแค่ t-1 key จึง disk-read ลูกที่ตามหลัง ${k} z = (${KEYS(z)})`, { hi: [x, y, z], bad: [y], vars: { i } });
    if (z.keys.length > t - 1) {
      r.snap("delNonmin", 14, d, `z มี ${z.keys.length} ≥ t key เอา successor มาแทน (กรณี 3b)`, { hi: [x, z], vars: { case: "3b", i } });
      r.snap("delNonmin", 15, d, "เรียก B-TREE-DEL-SUCC", { hi: [x, z], vars: { case: "3b" } });
      delSucc(r, x, i, z, d + 1);
      r.snap("delNonmin", 16, d, "return", { hi: [x], vars: { found: 1 } });
      return;
    }
    r.snap("delNonmin", 17, d, `ทั้ง y และ z มีแค่ t-1 key (กรณี 3c) รวม y + ${k} + z แล้วลบ ${k} จากก้อนที่รวม`, { hi: [x, y, z], bad: [y, z], vars: { case: "3c", i } });
    r.snap("delNonmin", 18, d, "เรียก B-TREE-JOIN-NODES", { hi: [x, y, z], vars: { case: "3c" } });
    joinNodes(r, x, i, y, z, d + 1, "fusion");
    r.snap("delNonmin", 19, d, `เรียก B-TREE-DEL-NONMIN ต่อที่ node ที่รวมแล้ว (${KEYS(y)})`, { hi: [y], vars: { case: "3c" } });
    delNonmin(r, y, k, d + 1);
    r.snap("delNonmin", 20, d, "return", { hi: [x], vars: { found: 1 } });
    return;
  }
  if (!x.kids.length) {
    r.snap("delNonmin", 21, d, `x เป็นใบและไม่มี ${k} แสดงว่าไม่มี ${k} ใน B-tree ไม่ต้องลบอะไร`, { hi: [x], vars: { found: 0 } });
    return;
  }
  const c = sib(x, i);
  r.snap("delNonmin", 21, d, `x ไม่ใช่ใบและไม่มี ${k}: ${k} ต้องอยู่ใน c_${i}[x] ถ้ามีในต้นไม้`, { hi: [x], vars: { i } });
  r.rd(c);
  r.snap("delNonmin", 22, d, `disk-read(c_${i}[x]) = (${KEYS(c)}) มี ${c.keys.length} key`, { hi: [x, c], vars: { i } });
  const small = c.keys.length === t - 1;
  if (small) {
    r.snap("delNonmin", 23, d, `c_${i}[x] มีแค่ t-1 = ${t - 1} key ถ้าลงไปแล้วลบจะขาด ต้องเติมก่อน เริ่มลอง sibling ซ้าย${i > 1 ? "" : " (ไม่มี เพราะเป็นลูกตัวแรก)"}`, { hi: [x, c], bad: [c], vars: { i, tie: 0 } });
    if (i > 1) {
      const L = sib(x, i - 1);
      r.rd(L);
      r.snap("delNonmin", 24, d, `disk-read sibling ซ้าย (${KEYS(L)})`, { hi: [x, L, c], bad: [c] });
      if (L.keys.length > t - 1) {
        r.snap("delNonmin", 25, d, `sibling ซ้ายมี ${L.keys.length} > t-1 key ยืมได้`, { hi: [x, L, c], bad: [c], vars: { act: "transfer-left" } });
        r.snap("delNonmin", 26, d, "เรียก B-TREE-KEY-FROM-LEFT", { hi: [x, L, c], vars: { act: "transfer-left" } });
        keyFromLeft(r, x, i - 1, L, c, d + 1, "transfer");
        r.snap("delNonmin", 27, d, `ตอนนี้ c_${i}[x] มี t key แล้ว เรียก B-TREE-DEL-NONMIN ลงไป`, { hi: [c] });
        delNonmin(r, c, k, d + 1);
        r.snap("delNonmin", 28, d, "return", { hi: [x] });
        return;
      }
      r.snap("delNonmin", 25, d, `sibling ซ้ายมีแค่ ${L.keys.length} = t-1 key ยืมไม่ได้`, { hi: [x, L, c], bad: [L, c] });
    }
    if (i <= x.keys.length) {
      r.snap("delNonmin", 29, d, `ลอง sibling ขวา (i = ${i} ≤ n[x] = ${x.keys.length})`, { hi: [x, c], bad: [c] });
      const Rr = sib(x, i + 1);
      r.rd(Rr);
      r.snap("delNonmin", 30, d, `disk-read sibling ขวา (${KEYS(Rr)})`, { hi: [x, c, Rr], bad: [c] });
      if (Rr.keys.length > t - 1) {
        r.snap("delNonmin", 31, d, `sibling ขวามี ${Rr.keys.length} > t-1 key ยืมได้`, { hi: [x, c, Rr], bad: [c], vars: { act: "transfer-right" } });
        r.snap("delNonmin", 32, d, "เรียก B-TREE-KEY-FROM-RIGHT", { hi: [x, c, Rr], vars: { act: "transfer-right" } });
        keyFromRight(r, x, i, c, Rr, d + 1, "transfer");
        r.snap("delNonmin", 33, d, `ตอนนี้ c_${i}[x] มี t key แล้ว เรียก B-TREE-DEL-NONMIN ลงไป`, { hi: [c] });
        delNonmin(r, c, k, d + 1);
        r.snap("delNonmin", 34, d, "return", { hi: [x] });
        return;
      }
      r.snap("delNonmin", 31, d, `sibling ขวามีแค่ ${Rr.keys.length} = t-1 key ยืมไม่ได้`, { hi: [x, c, Rr], bad: [c, Rr] });
    }
    if (i > 1) {
      const L = sib(x, i - 1);
      r.snap("delNonmin", 35, d, "ยืมไม่ได้ทั้งสองข้าง ทำ fusion: pseudocode เลือกรวมกับ sibling ซ้ายก่อนถ้ามี (i > 1)", { hi: [x, L, c], bad: [L, c], vars: { act: "fusion-left" } });
      r.snap("delNonmin", 36, d, "เรียก B-TREE-JOIN-NODES(x, i - 1, c_{i-1}[x], c_i[x])", { hi: [x, L, c], vars: { act: "fusion-left" } });
      joinNodes(r, x, i - 1, L, c, d + 1, "fusion กับ sibling ซ้าย");
      i--;
      r.snap("delNonmin", 37, d, `i ← i - 1 = ${i} (node ที่รวมแล้วคือ c_${i}[x])`, { hi: [L], vars: { i } });
      delNonmin(r, L, k, d + 1);
      r.snap("delNonmin", 39, d, "return", { hi: [x] });
      return;
    }
    const Rr = sib(x, i + 1);
    r.snap("delNonmin", 40, d, "เป็นลูกตัวแรก ไม่มี sibling ซ้าย ทำ fusion กับ sibling ขวา (i ≤ n[x])", { hi: [x, c, Rr], bad: [c, Rr], vars: { act: "fusion-right" } });
    r.snap("delNonmin", 41, d, "เรียก B-TREE-JOIN-NODES(x, i, c_i[x], c_{i+1}[x])", { hi: [x, c, Rr], vars: { act: "fusion-right" } });
    joinNodes(r, x, i, c, Rr, d + 1, "fusion กับ sibling ขวา");
    delNonmin(r, c, k, d + 1);
    r.snap("delNonmin", 43, d, "return", { hi: [x] });
    return;
  }
  r.snap("delNonmin", 44, d, `c_${i}[x] มี ${c.keys.length} ≥ t key ลงไปได้เลย เรียก B-TREE-DEL-NONMIN(c_${i}[x], ${k})`, { hi: [c], vars: { act: "descend", i } });
  delNonmin(r, c, k, d + 1);
}

export function bDelete(root: BN | null, t: number, k: Key): Step<SB>[] {
  const r = new Run(root, t, k);
  if (!r.root) { r.snap("delete", 0, 0, "ต้นไม้ว่าง ไม่มี key ให้ลบ", { vars: { found: 0 } }); return r.steps; }
  const R = r.root;
  r.snap("delete", 1, 0, `ลบ ${k}: r ← root[T] = (${KEYS(R)})`, { hi: [R] });
  r.snap("delete", 2, 0, "เรียก B-TREE-DEL-NONMIN(r, k)", { hi: [R] });
  delNonmin(r, R, k, 1);
  const root2 = r.root!;
  if (root2.keys.length === 0) {
    r.snap("delete", 3, 0, "n[root[T]] == 0 root ไม่เหลือ key แล้ว", { hi: [root2], bad: [root2], vars: { found: r.found } });
    const y = root2;
    r.root = y.kids[0] ?? null;
    r.snap("delete", 6, 0, r.root ? "root[T] ← c_1[root[T]] แล้ว DISK-FREE(y) ความสูงของ B-tree ลดลง 1" : "ลบ key สุดท้ายแล้ว ต้นไม้ว่าง", { hi: [r.root ?? undefined], vars: { found: r.found } });
  } else r.snap("delete", 3, 0, `n[root[T]] = ${root2.keys.length} ≠ 0 ความสูงเท่าเดิม${r.found ? "" : ` และไม่มี ${k} ใน B-tree จึงไม่มีอะไรถูกลบ`}`, { hi: [root2], vars: { found: r.found } });
  return r.steps;
}
