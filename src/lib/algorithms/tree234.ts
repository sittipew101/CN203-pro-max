import type { Step } from "./step";

// 2-3-4 tree ตาม CN203-Lec03B หน้า 13-34 และเอกสาร TopDownDeletion
// สไลด์อธิบาย split/transfer/fusion เป็นภาพกับข้อความ ไม่มี pseudocode listing ด้านล่างเป็นของเราเรียบเรียงจากหน้า 17-31
// และเอกสาร TopDownDeletion ตัวเลือก sibling เมื่อ transfer ได้ทั้งสองข้าง: เลือกซ้ายก่อน (สไลด์ไม่ระบุ)

/** slot = ลิงก์ช่องที่เท่าไรของพ่อ ใช้เฉพาะ multi-way tree ที่มีบางช่องว่าง (สไลด์หน้า 10-11) */
export interface T { id: number; keys: number[]; kids: T[]; slot?: number }
export interface S234 {
  root: T | null;
  /** node ที่กำลังพิจารณา */
  hi: number[];
  /** node ที่ล้น (4 key) หรือขาด (0 key) */
  bad: number[];
  /** key ที่กำลังพูดถึง */
  mark?: number;
}
/** รูปแบบเขียนต้นไม้ในเทสต์และ preset: [keys, ...kids] */
export type Spec = [number[], ...Spec[]];

export const code234 = {
  insertBU: [
    "Algorithm insertBottomUp(T, k)",
    "v = leaf reached by searching for k",
    "add k to v",
    "while v has 4 keys:               // overflow",
    "    split v into v' (k1 k2) and v'' (k4)",
    "    move k3 up into the parent u (new root if v is root)",
    "    v = u",
  ],
  insertTD: [
    "Algorithm insertTopDown(T, k)",
    "v = root",
    "loop:",
    "    if v is a 4-node:",
    "        split v: middle key moves up to the parent",
    "        v = the half that k belongs to",
    "    if v is a leaf: stop",
    "    v = child of v on the search path for k",
    "add k to v",
  ],
  removeBU: [
    "Algorithm removeBottomUp(T, k)",
    "v = node that holds k",
    "if v is not a leaf:",
    "    replace k by its inorder successor, v = that leaf",
    "remove the key from leaf v",
    "while v has no key:               // underflow",
    "    if an adjacent sibling w has 2+ keys:",
    "        transfer: u's key moves to v, w's key moves to u",
    "    else:",
    "        fusion: merge v, w and u's key between them",
    "        v = u",
  ],
  removeTD: [
    "Algorithm removeTopDown(T, k)",
    "v = root",
    "loop:",
    "    if v is a 1-key node and not the root:",
    "        if an adjacent sibling w has 2+ keys:",
    "            transfer through the parent u",
    "        else:",
    "            fusion of v, w and u's key  // u root with 1 key: merged node is the new root",
    "    if k is in v and v is not a leaf: go to the successor (child after k, then leftmost)",
    "    else if v is a leaf: stop",
    "    else v = child of v on the search path for k",
    "remove k (or the successor, which replaces k) from the leaf",
  ],
  search: [
    "Algorithm search(T, k)",
    "v = root",
    "while v is not empty:",
    "    compare k with the keys of v, left to right",
    "    if k is in v: return found",
    "    v = the child between the two keys around k",
    "return not found",
  ],
} as const;

let nextId = 1;
const mk = (keys: number[], kids: T[] = []): T => ({ id: nextId++, keys, kids });
export const mkNode = mk;
export function build(spec: Spec | null): T | null {
  if (!spec) return null;
  const [keys, ...kids] = spec;
  return mk([...keys], kids.map((k) => build(k)!));
}
export const shape = (t: T | null): Spec | null => (t ? ([t.keys, ...t.kids.map((k) => shape(k)!)] as Spec) : null);
export const clone = (t: T | null): T | null => (t ? { id: t.id, keys: [...t.keys], kids: t.kids.map((k) => clone(k)!), ...(t.slot !== undefined ? { slot: t.slot } : {}) } : null);
export const inorder = (t: T | null): number[] => (t ? t.keys.flatMap((k, i) => [...(t.kids[i] ? inorder(t.kids[i]) : []), k]).concat(t.kids[t.keys.length] ? inorder(t.kids[t.keys.length]) : []) : []);
export const height = (t: T | null): number => (!t ? -1 : t.kids.length ? 1 + height(t.kids[0]) : 0);
export const countKeys = (t: T | null): number => (t ? t.keys.length + t.kids.reduce((s, k) => s + countKeys(k), 0) : 0);
export function nodes(t: T | null): T[] { return t ? [t, ...t.kids.flatMap(nodes)] : []; }

/** ถูกต้องตามนิยาม: 1-3 key ต่อ node, key เรียง, จำนวนลูก = key+1, ใบอยู่ชั้นเดียวกัน, ช่วงของ key ถูก */
export function is234(t: T | null): boolean {
  if (!t) return true;
  let leafDepth = -1;
  const go = (n: T, lo: number, hi: number, d: number): boolean => {
    if (n.keys.length < 1 || n.keys.length > 3) return false;
    for (let i = 0; i < n.keys.length; i++) if (n.keys[i] <= lo || n.keys[i] >= hi || (i && n.keys[i] <= n.keys[i - 1])) return false;
    if (!n.kids.length) { if (leafDepth < 0) leafDepth = d; return leafDepth === d; }
    if (n.kids.length !== n.keys.length + 1) return false;
    return n.kids.every((c, i) => go(c, i ? n.keys[i - 1] : lo, i < n.keys.length ? n.keys[i] : hi, d + 1));
  };
  return go(t, -Infinity, Infinity, 0);
}

export const finalTree = (steps: Step<S234>[]): T | null => (steps.length ? steps[steps.length - 1].state.root : null);

class Run {
  steps: Step<S234>[] = [];
  root: T | null;
  constructor(public name: keyof typeof code234, root: T | null) { this.root = clone(root); }
  snap(line: number, explain: string, o: { hi?: (T | undefined)[]; bad?: (T | undefined)[]; mark?: number; vars?: Record<string, string | number> } = {}) {
    const ids = (a?: (T | undefined)[]) => (a ?? []).filter((x): x is T => !!x).map((x) => x.id);
    this.steps.push({ code: this.name, line, depth: 0, state: { root: clone(this.root), hi: ids(o.hi), bad: ids(o.bad), mark: o.mark }, vars: o.vars ?? {}, focus: ids(o.hi), explain });
  }
  /** parent ของ node และ index ในพ่อ */
  loc(n: T): { u: T | null; i: number } {
    const go = (p: T): { u: T | null; i: number } | null => {
      const i = p.kids.indexOf(n);
      if (i >= 0) return { u: p, i };
      for (const c of p.kids) { const r = go(c); if (r) return r; }
      return null;
    };
    if (this.root === n) return { u: null, i: 0 };
    return (this.root && go(this.root)) || { u: null, i: 0 };
  }
}

const KEYS = (n: T) => n.keys.join(" ");
const sideOf = (k: number, n: T) => { let i = 0; while (i < n.keys.length && k > n.keys[i]) i++; return i; };

export function search(root: T | null, k: number): Step<S234>[] {
  const r = new Run("search", root);
  let v = r.root;
  r.snap(1, v ? `เริ่มที่ root (${KEYS(v)})` : "ต้นไม้ว่าง", { hi: [v ?? undefined], mark: k });
  while (v) {
    const i = sideOf(k, v);
    if (v.keys[i] === k) { r.snap(4, `เจอ ${k} ใน node (${KEYS(v)})`, { hi: [v], mark: k }); return r.steps; }
    if (!v.kids.length) { r.snap(2, `ถึงใบ (${KEYS(v)}) แล้วไม่เจอ ${k} (ไม่มี subtree ให้ลงต่อ)`, { hi: [v], mark: k }); return r.steps; }
    const lo = i ? `${v.keys[i - 1]} <` : "";
    const hi = i < v.keys.length ? `< ${v.keys[i]}` : "";
    r.snap(3, `เทียบ ${k} กับ ${KEYS(v)}: ${lo} ${k} ${hi} จึงลงลูกตัวที่ ${i + 1}`, { hi: [v], mark: k });
    v = v.kids[i];
    r.snap(5, `ลงมาที่ node (${KEYS(v)})`, { hi: [v], mark: k });
  }
  r.snap(6, `ไม่เจอ ${k}`, { mark: k });
  return r.steps;
}

/** แบ่ง 5-node (4 key): k1 k2 อยู่ซ้าย, k3 ขึ้น, k4 อยู่ขวา (สไลด์หน้า 19) */
function splitOverflow(r: Run, v: T, line: number): T {
  const { u, i } = r.loc(v);
  const [k1, k2, k3, k4] = v.keys;
  const right = mk([k4], v.kids.slice(3));
  v.keys = [k1, k2];
  v.kids = v.kids.slice(0, 3);
  let parent = u;
  if (!u) { parent = mk([k3], [v, right]); r.root = parent; }
  else { u.keys.splice(i, 0, k3); u.kids.splice(i + 1, 0, right); }
  r.snap(line, `split: ${k1} ${k2} อยู่ใน v', ${k4} อยู่ใน v'', ${k3} ขึ้นไปที่ ${u ? "พ่อ" : "root ใหม่"}`, { hi: [v, right, parent!], mark: k3, vars: { up: k3 } });
  return parent!;
}

export function insertBU(root: T | null, k: number): Step<S234>[] {
  const r = new Run("insertBU", root);
  if (!r.root) { r.root = mk([k]); r.snap(2, `ต้นไม้ว่าง สร้าง root ที่เก็บ ${k}`, { hi: [r.root], mark: k }); return r.steps; }
  let v = r.root;
  while (v.kids.length) {
    if (v.keys.includes(k)) { r.snap(1, `${k} มีอยู่แล้ว ไม่เพิ่ม`, { hi: [v], mark: k }); return r.steps; }
    v = v.kids[sideOf(k, v)];
  }
  if (v.keys.includes(k)) { r.snap(1, `${k} มีอยู่แล้ว ไม่เพิ่ม`, { hi: [v], mark: k }); return r.steps; }
  r.snap(1, `ค้นหา ${k} ลงถึงใบ (${KEYS(v)})`, { hi: [v], mark: k });
  v.keys.push(k); v.keys.sort((a, b) => a - b);
  const over = v.keys.length === 4;
  r.snap(2, over ? `ใส่ ${k} แล้ว node กลายเป็น 5-node (4 key) เกิด overflow` : `ใส่ ${k} ลงใบ ไม่ล้น จบ`, { hi: [v], bad: over ? [v] : [], mark: k });
  while (v.keys.length === 4) {
    const u = splitOverflow(r, v, 4);
    v = u;
    const o = v.keys.length === 4;
    r.snap(6, o ? `พ่อ (${KEYS(v)}) ล้นต่อ ทำ split อีกรอบ` : `พ่อ (${KEYS(v)}) ไม่ล้น จบ`, { hi: [v], bad: o ? [v] : [] });
  }
  return r.steps;
}

/** แบ่ง 4-node แบบ top-down: key กลางขึ้น แล้วแยกอีกสองตัวเป็นสองลูก (หน้า 24-25) */
function splitFull(r: Run, v: T): { top: T; left: T; right: T } {
  const { u, i } = r.loc(v);
  const [a, b, c] = v.keys;
  const right = mk([c], v.kids.slice(2));
  v.keys = [a];
  v.kids = v.kids.slice(0, 2);
  let top = u;
  if (!u) { top = mk([b], [v, right]); r.root = top; }
  else { u.keys.splice(i, 0, b); u.kids.splice(i + 1, 0, right); }
  return { top: top!, left: v, right };
}

export function insertTD(root: T | null, k: number): Step<S234>[] {
  const r = new Run("insertTD", root);
  if (!r.root) { r.root = mk([k]); r.snap(8, `ต้นไม้ว่าง สร้าง root ที่เก็บ ${k}`, { hi: [r.root], mark: k }); return r.steps; }
  let v = r.root;
  r.snap(1, `เริ่มที่ root (${KEYS(v)})`, { hi: [v], mark: k });
  for (;;) {
    if (v.keys.includes(k)) { r.snap(2, `${k} มีอยู่แล้ว ไม่เพิ่ม`, { hi: [v], mark: k }); return r.steps; }
    if (v.keys.length === 3) {
      const b = v.keys[1];
      r.snap(3, `เจอ 4-node (${KEYS(v)}) บนทางลง ต้อง split ก่อน`, { hi: [v], bad: [v], mark: k });
      const { top, left, right } = splitFull(r, v);
      v = k < b ? left : right;
      r.snap(4, `split: ${b} ขึ้นไปที่${top.keys.length === 1 && top === r.root && top.kids.length === 2 ? " root ใหม่" : "พ่อ"} ที่เหลือแยกเป็นสองลูก ${k} ต้องไปทาง (${KEYS(v)})`, { hi: [left, right, top], mark: b, vars: { up: b } });
    }
    if (!v.kids.length) break;
    v = v.kids[sideOf(k, v)];
    r.snap(7, `ลงมาที่ node (${KEYS(v)})`, { hi: [v], mark: k });
  }
  if (v.keys.includes(k)) { r.snap(2, `${k} มีอยู่แล้ว ไม่เพิ่ม`, { hi: [v], mark: k }); return r.steps; }
  v.keys.push(k); v.keys.sort((a, b) => a - b);
  r.snap(8, `ถึงใบ ใส่ ${k} ได้เลย เพราะใบนี้ไม่ใช่ 4-node จึงไม่เคยล้น`, { hi: [v], mark: k });
  return r.steps;
}

const pickSib = (u: T, i: number): { w: T; side: "l" | "r"; rich: boolean; tie: boolean } => {
  const l = i > 0 ? u.kids[i - 1] : undefined;
  const rr = i < u.kids.length - 1 ? u.kids[i + 1] : undefined;
  // tie = มีสองข้างและทางเลือกให้ผลต่างกัน (ทั้งคู่ให้ได้ หรือทั้งคู่ให้ไม่ได้) สไลด์ไม่บอกว่าเลือกข้างไหน เราเลือกซ้าย
  const tie = !!l && !!rr && (l.keys.length >= 2) === (rr.keys.length >= 2);
  if (l && l.keys.length >= 2) return { w: l, side: "l", rich: true, tie };
  if (rr && rr.keys.length >= 2) return { w: rr, side: "r", rich: true, tie };
  return l ? { w: l, side: "l", rich: false, tie } : { w: rr!, side: "r", rich: false, tie };
};

/** transfer: key ของพ่อลงมาที่ v และ key ของพี่น้องขึ้นไปที่พ่อ (หน้า 29) */
function transfer(r: Run, v: T, u: T, i: number, w: T, side: "l" | "r", line: number) {
  if (side === "l") {
    v.keys.unshift(u.keys[i - 1]); u.keys[i - 1] = w.keys.pop()!;
    if (w.kids.length) v.kids.unshift(w.kids.pop()!);
  } else {
    v.keys.push(u.keys[i]); u.keys[i] = w.keys.shift()!;
    if (w.kids.length) v.kids.push(w.kids.shift()!);
  }
  r.snap(line, `transfer: ${side === "l" ? "key ของพ่อ" : "key ของพ่อ"}ลงมาที่ node ที่ขาด และ key ของพี่น้อง (${KEYS(w)}) ขึ้นไปแทนที่พ่อ`, { hi: [v, w, u] });
}

/** fusion: รวม v, พี่น้อง w และ key ของพ่อที่คั่นอยู่ (หน้า 30) คืน node ที่รวมแล้ว */
function fusion(r: Run, v: T, u: T, i: number, w: T, side: "l" | "r", line: number): T {
  const [a, b, j] = side === "l" ? [w, v, i - 1] : [v, w, i];
  const sep = u.keys[j];
  a.keys = [...a.keys, sep, ...b.keys];
  a.kids = [...a.kids, ...b.kids];
  u.keys.splice(j, 1); u.kids.splice(j + 1, 1);
  const wasRoot = r.root === u && u.keys.length === 0;
  if (wasRoot) r.root = a;
  r.snap(line, `fusion: รวม node ทั้งสองกับ key ${sep} ของพ่อเป็น (${KEYS(a)})${wasRoot ? " พ่อคือ root ที่หมด key ความสูงลดลงหนึ่ง" : ""}`, { hi: [a], mark: sep, bad: u.keys.length === 0 && !wasRoot ? [u] : [] });
  return a;
}

function leftmostLeaf(n: T): T { while (n.kids.length) n = n.kids[0]; return n; }
function findNode(t: T | null, k: number): T | null {
  let v = t;
  while (v) { const i = sideOf(k, v); if (v.keys[i] === k) return v; v = v.kids[i] ?? null; }
  return null;
}

export function removeBU(root: T | null, k: number): Step<S234>[] {
  const r = new Run("removeBU", root);
  let v = findNode(r.root, k);
  if (!v) { r.snap(1, `ไม่มี ${k} ในต้นไม้ ไม่ต้องลบ`, { mark: k }); return r.steps; }
  r.snap(1, `เจอ ${k} ใน node (${KEYS(v)})`, { hi: [v], mark: k });
  if (v.kids.length) {
    const i = v.keys.indexOf(k);
    const leaf = leftmostLeaf(v.kids[i + 1]);
    const s = leaf.keys[0];
    v.keys[i] = s; leaf.keys.shift();
    r.snap(3, `${k} ไม่ได้อยู่ในใบ เอา inorder successor ${s} มาแทน แล้วลบ ${s} ออกจากใบ`, { hi: [v, leaf], mark: s, bad: leaf.keys.length === 0 ? [leaf] : [] });
    v = leaf;
  } else {
    v.keys.splice(v.keys.indexOf(k), 1);
    r.snap(4, `ลบ ${k} ออกจากใบ${v.keys.length === 0 ? " ใบว่าง เกิด underflow" : ""}`, { hi: [v], bad: v.keys.length === 0 ? [v] : [] });
  }
  while (v.keys.length === 0) {
    const { u, i } = r.loc(v);
    if (!u) { r.root = null; r.snap(5, "root ว่าง ต้นไม้ว่าง", {}); return r.steps; }
    const { w, side, rich, tie } = pickSib(u, i);
    r.snap(5, `node ว่าง (underflow) พี่น้องข้าง${side === "l" ? "ซ้าย" : "ขวา"} (${KEYS(w)}) ${rich ? "มี 2 key ขึ้นไป ทำ transfer ได้" : "มี 1 key ให้ไม่ได้ ต้องทำ fusion"}`, { hi: [v, w, u], bad: [v], vars: { act: rich ? "transfer" : "fusion", side, tie: tie ? 1 : 0 } });
    if (rich) { transfer(r, v, u, i, w, side, 7); return r.steps; }
    const merged = fusion(r, v, u, i, w, side, 9);
    if (r.root === merged) return r.steps;
    v = u;
    if (v.keys.length === 0) r.snap(10, "พ่อว่างต่อ (underflow) ทำซ้ำที่พ่อ", { hi: [v], bad: [v] });
  }
  return r.steps;
}

export function removeTD(root: T | null, k: number): Step<S234>[] {
  const r = new Run("removeTD", root);
  if (!findNode(r.root, k)) { r.snap(1, `ไม่มี ${k} ในต้นไม้ ไม่ต้องลบ`, { mark: k }); return r.steps; }
  let v = r.root!;
  let succ = false; // true = กำลังลงไปหา successor ของ k
  r.snap(1, `เริ่มที่ root (${KEYS(v)})`, { hi: [v], mark: k });
  for (;;) {
    if (v !== r.root && v.keys.length === 1) {
      const { u, i } = r.loc(v);
      const { w, side, rich, tie } = pickSib(u!, i);
      r.snap(3, `node (${KEYS(v)}) มี key เดียว ต้องเพิ่มก่อนลงต่อ พี่น้องข้าง${side === "l" ? "ซ้าย" : "ขวา"} (${KEYS(w)}) ${rich ? "มี 2 key ขึ้นไป จึง transfer" : "มี 1 key จึง fusion"}`, { hi: [v, w, u!], bad: [v], vars: { act: rich ? "transfer" : "fusion", side, tie: tie ? 1 : 0 } });
      if (rich) transfer(r, v, u!, i, w, side, 5);
      else v = fusion(r, v, u!, i, w, side, 7);
    }
    const idx = v.keys.indexOf(k);
    if (!v.kids.length) break;
    if (idx >= 0) { succ = true; v = v.kids[idx + 1]; }
    else if (succ) v = v.kids[0];
    else v = v.kids[sideOf(k, v)];
    r.snap(idx >= 0 || succ ? 8 : 10, idx >= 0 ? `เจอ ${k} ใน node ใน ลงไปทาง successor (ลูกหลัง ${k} แล้วซ้ายสุด)` : `ลงมาที่ node (${KEYS(v)})`, { hi: [v], mark: k });
  }
  if (v.keys.includes(k)) { // ใบที่ถึงมี k อยู่เอง (หรือ transfer ดัน k ลงมาที่ใบ) ลบตรง ๆ
    v.keys.splice(v.keys.indexOf(k), 1);
    if (v === r.root && v.keys.length === 0) { r.root = null; r.snap(11, `ลบ ${k} ซึ่งเป็น key สุดท้าย ต้นไม้ว่าง`, {}); return r.steps; }
    r.snap(11, `ลบ ${k} ออกจากใบ (ใบมีไม่น้อยกว่า 2 key ก่อนลบ จึงไม่ว่าง ยกเว้นเป็น root)`, { hi: [v] });
  } else {
    const s = v.keys.shift()!;
    const holder = findNode(r.root, k)!;
    holder.keys[holder.keys.indexOf(k)] = s;
    r.snap(11, `ถึงใบ (successor คือ ${s}) เอา ${s} ออกจากใบ แล้วใส่แทน ${k}`, { hi: [v, holder], mark: s });
  }
  return r.steps;
}
