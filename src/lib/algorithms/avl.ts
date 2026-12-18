import type { Step } from "./step";

// AVL tree ตาม CN203-Lec03A หน้า 3-37 BF = hR - hL ต้นไม้ว่างสูง -1
// สไลด์อธิบายขั้นตอนเป็นข้อความ ไม่มี pseudocode ให้คัด listing ด้านล่างเป็นของเราที่เรียบเรียงจากหน้า 9, 12, 19-20, 31
// ใช้ชื่อ w (node ใหม่), z (node แรกที่ไม่สมดุล), y, x และ case 1-4 ตามหน้า 12-34

export interface N { id: number; key: number; h: number; l: N | null; r: N | null }
export interface Ghost { key: number; parent: number; side: "l" | "r" }
export interface AvlState {
  root: N | null;
  /** id ของ node ที่มีบทบาทในขั้นนี้ ใช้ติดป้าย w/z/y/x */
  roles: { w?: number; z?: number; y?: number; x?: number };
  /** node ที่กำลังจะถูกลบ (วาดเป็นเงาประ ตามภาพสีเหลืองในสไลด์หน้า 21-28) */
  ghost?: Ghost;
}
export type Tie = "single" | "double";

export const avlCode = {
  avlInsert: [
    "Algorithm avlInsert(T, k)",
    "insert k as a new leaf w, just as in a binary search tree",
    "for each node v on the path from w up to the root",
    "    recompute height(v) and BF(v) = hR - hL",
    "    if |BF(v)| > 1                         // v is the first unbalanced node: z",
    "        y = child of z with higher height",
    "        x = child of y with higher height  // tie: choose the ancestor of w",
    "        rotate x, y, z (case 1-4)          // single or double rotation",
    "        stop: the tree is an AVL tree again",
  ],
  avlRemove: [
    "Algorithm avlRemove(T, k)",
    "u = the node that stores k",
    "if u has two children: copy the key of its inorder successor into u, then u = the successor's node",
    "remove node u just as in a binary search tree",
    "for each node v on the path from u's parent up to the root",
    "    recompute height(v) and BF(v) = hR - hL",
    "    if |BF(v)| > 1                         // v is an unbalanced node: z",
    "        y = child of z with higher height",
    "        x = child of y with higher height  // tie: see the note on the page",
    "        rotate x, y, z (case 1-4)",
    "        keep going up: a rotation can unbalance a higher node",
  ],
} as const;
export type AvlFn = keyof typeof avlCode;

// ---------- ต้นไม้ ----------
export const height = (n: N | null) => (n ? n.h : -1);
export const bf = (n: N) => height(n.r) - height(n.l);
const mk = (id: number, key: number, l: N | null, r: N | null): N => ({ id, key, l, r, h: 1 + Math.max(height(l), height(r)) });
const maxId = (n: N | null): number => (n ? Math.max(n.id, maxId(n.l), maxId(n.r)) : 0);

export type Spec = [number, (Spec | null)?, (Spec | null)?];
/** สร้างต้นไม้จาก [key, ซ้าย, ขวา] id เรียงตาม preorder (ใช้ในเทสต์และตัวอย่างสไลด์) */
export function tree(spec: Spec | null): N | null {
  let id = 0;
  const go = (s: Spec | null | undefined): N | null => {
    if (!s) return null;
    const my = ++id;
    const l = go(s[1]);
    const r = go(s[2]);
    return mk(my, s[0], l, r);
  };
  return go(spec);
}
/** [key, ซ้าย, ขวา] ของต้นไม้ ไม่รวม id และ h */
export const shape = (n: N | null): Spec | null => (n ? ([n.key, shape(n.l), shape(n.r)] as Spec) : null);
export const inorder = (n: N | null): number[] => (n ? [...inorder(n.l), n.key, ...inorder(n.r)] : []);
export const size = (n: N | null): number => (n ? 1 + size(n.l) + size(n.r) : 0);

/** bf=false: เช็คเฉพาะ h ที่เก็บไว้ตรงกับที่คำนวณใหม่ (ใช้กับ state ระหว่างทางที่ยังไม่สมดุลหรือ key ซ้ำชั่วคราว) */
export function isAvl(n: N | null, opts: { bf: boolean } = { bf: true }): boolean {
  const ok = (v: N | null, lo: number, hi: number): boolean => {
    if (!v) return true;
    if (v.h !== 1 + Math.max(height(v.l), height(v.r))) return false;
    if (opts.bf && (Math.abs(bf(v)) > 1 || v.key <= lo || v.key >= hi)) return false;
    return ok(v.l, lo, v.key) && ok(v.r, v.key, hi);
  };
  return ok(n, -Infinity, Infinity);
}

/** จำนวน node น้อยสุดของ AVL สูง h: N(h) = N(h-1) + N(h-2) + 1 (หน้า 6-7) */
export const minNodes = (h: number): number => { let a = 0, b = 1; for (let i = 0; i < h; i++) [a, b] = [b, a + b + 1]; return h < 0 ? 0 : b; };
/** จำนวน leaf น้อยสุด: L(h) = L(h-1) + L(h-2) (Hw03 ข้อ 1) */
export const minLeaves = (h: number): number => { let a = 1, b = 1; for (let i = 1; i < h; i++) [a, b] = [b, a + b]; return h <= 1 ? 1 : b; };
/** height ต่ำสุดที่เป็นไปได้ของ AVL ที่มี n node: ใหญ่สุด h ที่ N(h) ≤ n (กลางภาค 2/2565 ข้อ 4ก ถามกลับด้าน) */
export const maxHeightFor = (n: number) => { let h = 0; while (minNodes(h + 1) <= n) h++; return h; };

const balanced = (n: N | null): boolean => !n || (Math.abs(bf(n)) <= 1 && balanced(n.l) && balanced(n.r));
/** AVL สูง h ที่มี node น้อยสุด (ซ้ายสูง h-1 ขวาสูง h-2) key เรียงตาม inorder 1, 2, 3, ... */
export function fibTree(h: number): N | null {
  let key = 0;
  let id = 0;
  const go = (d: number): N | null => {
    if (d < 0) return null;
    const my = ++id;
    const l = go(d - 1);
    const k = ++key;
    return mk(my, k, l, go(d - 2));
  };
  return go(h);
}
/** ทุก node ที่ |BF| > 1 */
export const unbalancedNodes = (n: N | null): N[] => (n ? [...unbalancedNodes(n.l), ...(Math.abs(bf(n)) > 1 ? [n] : []), ...unbalancedNodes(n.r)] : []);

const find = (n: N | null, id: number): N | null => (!n ? null : n.id === id ? n : find(n.l, id) ?? find(n.r, id));
/** แทน subtree ที่ id นั้นด้วยผลของ f แล้วคำนวณ h ของ node บนทางขึ้นใหม่ */
function replace(n: N | null, id: number, f: (v: N) => N | null): N | null {
  if (!n) return null;
  if (n.id === id) return f(n);
  return mk(n.id, n.key, replace(n.l, id, f), replace(n.r, id, f));
}
/** id ของ node ตั้งแต่ root ถึง id (รวมตัวมันเอง) */
function pathTo(n: N | null, id: number): number[] | null {
  if (!n) return null;
  if (n.id === id) return [n.id];
  const p = pathTo(n.l, id) ?? pathTo(n.r, id);
  return p ? [n.id, ...p] : null;
}
const bstInsert = (n: N | null, key: number, id: number): N => (!n ? mk(id, key, null, null) : key < n.key ? mk(n.id, n.key, bstInsert(n.l, key, id), n.r) : mk(n.id, n.key, n.l, bstInsert(n.r, key, id)));

/** หมุนตาม trinode x, y, z (หน้า 13-14) คืน subtree ใหม่กับเลข case: 1 = RR, 2 = LL (single), 3 = RL, 4 = LR (double) */
export function restructure(z: N, y: N, x: N): { root: N; case: 1 | 2 | 3 | 4 } {
  if (y === z.r && x === y.r) return { case: 1, root: mk(y.id, y.key, mk(z.id, z.key, z.l, y.l), x) };
  if (y === z.l && x === y.l) return { case: 2, root: mk(y.id, y.key, x, mk(z.id, z.key, y.r, z.r)) };
  if (y === z.r && x === y.l) return { case: 3, root: mk(x.id, x.key, mk(z.id, z.key, z.l, x.l), mk(y.id, y.key, x.r, y.r)) };
  return { case: 4, root: mk(x.id, x.key, mk(y.id, y.key, y.l, x.l), mk(z.id, z.key, x.r, z.r)) };
}
const caseName = (c: number) => ({ 1: "single rotation (z, y, x เอียงขวา-ขวา)", 2: "single rotation (z, y, x เอียงซ้าย-ซ้าย)", 3: "double rotation (z→y ขวา, y→x ซ้าย)", 4: "double rotation (z→y ซ้าย, y→x ขวา)" })[c];

/** สร้างต้นไม้จากลำดับ key โดย insert ทีละตัว (ไม่เก็บ step) */
export function build(keys: number[]): N | null {
  let t: N | null = null;
  for (const k of keys) t = finalTree(insert(t, k));
  return t;
}
export const finalTree = (steps: Step<AvlState>[]) => steps.at(-1)!.state.root;

type Vars = Record<string, string | number>;
function rec(code: AvlFn, steps: Step<AvlState>[], line: number, state: AvlState, vars: Vars, focus: number[], explain: string) {
  steps.push({ code, line, depth: 0, state, vars: { ...vars }, focus: focus.map((id) => find(state.root, id)?.key ?? id), explain });
}

/** ขั้นหมุน: คืนต้นไม้ใหม่ ลงบันทึกทั้งตอนเจอ y, x และตอนหมุน */
function fix(code: AvlFn, steps: Step<AvlState>[], root: N, zId: number, lines: { y: number; x: number; rot: number }, vars: Vars, towardW: number | null, tie: Tie): N {
  const z = find(root, zId)!;
  const k = (n: N) => n.key;
  const y = height(z.l) >= height(z.r) ? z.l! : z.r!;
  rec(code, steps, lines.y, { root, roles: { z: z.id, y: y.id } }, { ...vars, z: k(z) }, [z.id, y.id], `y คือลูกของ z=${k(z)} ที่สูงกว่า (h ${height(z.l)} กับ ${height(z.r)}) จึงเป็น ${k(y)}`);
  let x: N;
  let why: string;
  if (height(y.l) !== height(y.r)) { x = height(y.l) > height(y.r) ? y.l! : y.r!; why = `ลูกของ y ที่สูงกว่าคือ ${k(x)}`; }
  else if (towardW !== null && (y.l?.id === towardW || y.r?.id === towardW || find(y.l, towardW) || find(y.r, towardW))) { x = find(y.l, towardW) ? y.l! : y.r!; why = `ลูกของ y สูงเท่ากัน เลือก ${k(x)} ที่เป็น ancestor ของ w`; }
  else {
    const same = y === z.l ? y.l! : y.r!;
    const other = y === z.l ? y.r! : y.l!;
    // หมุนคู่ตอน y มี BF 0 ใช้ได้เฉพาะบางรูป (สไลด์หน้า 28-30 x เป็น leaf) ถ้าหมุนแล้วยังไม่สมดุลต้องถอยไปหมุนเดี่ยว
    const dblOk = tie === "double" && balanced(restructure(z, y, other).root);
    x = dblOk ? other : same;
    why = `ลูกของ y สูงเท่ากัน (BF ของ y = 0) เลือกตัวที่ ${dblOk ? "เอียงสวนทางกับ y จึงหมุนคู่" : tie === "double" ? "เอียงทางเดียวกับ y จึงหมุนเดี่ยว (หมุนคู่แล้วยังไม่สมดุลในรูปนี้ ใช้ไม่ได้)" : "เอียงทางเดียวกับ y จึงหมุนเดี่ยว (ได้ผลเสมอ)"}: ${k(x)}`;
  }
  rec(code, steps, lines.x, { root, roles: { z: z.id, y: y.id, x: x.id } }, { ...vars, z: k(z), y: k(y), x: k(x) }, [z.id, y.id, x.id], `x คือ ${why}`);
  const res = restructure(z, y, x);
  const next = replace(root, z.id, () => res.root)!;
  const rotations = ((vars.rotations as number) ?? 0) + 1;
  vars.rotations = rotations;
  rec(code, steps, lines.rot, { root: next, roles: { x: x.id, y: y.id, z: z.id } }, { ...vars, z: k(z), y: k(y), x: k(x), case: res.case, rotations }, [x.id, y.id, z.id], `หมุน case ${res.case}: ${caseName(res.case)} ต้นไม้ย่อยที่ราก ${k(z)} เปลี่ยนเป็นราก ${k(res.root)}`);
  return next;
}

/** insert k (สไลด์หน้า 9-18) ไม่เปลี่ยน input */
export function insert(root: N | null, key: number): Step<AvlState>[] {
  const steps: Step<AvlState>[] = [];
  const vars: Vars = { k: key, rotations: 0 };
  let dup = false;
  for (let v = root; v; v = key < v.key ? v.l : v.r) if (v.key === key) dup = true;
  if (dup) {
    rec("avlInsert", steps, 1, { root, roles: {} }, vars, [], `มี ${key} อยู่แล้ว ไม่ insert ซ้ำ ต้นไม้ไม่เปลี่ยน`);
    return steps;
  }
  rec("avlInsert", steps, 0, { root, roles: {} }, vars, [], `insert ${key} ลง AVL tree`);
  const w = maxId(root) + 1;
  let t = bstInsert(root, key, w);
  vars.w = key;
  rec("avlInsert", steps, 1, { root: t, roles: { w } }, { ...vars, w: key }, [w], `วาง ${key} เป็น leaf ใหม่ w เหมือน binary search tree ตอนนี้ยังไม่ได้ตรวจความสมดุล`);
  const path = pathTo(t, w)!.slice(0, -1).reverse();
  for (const id of path) {
    const v = find(t, id)!;
    const b = bf(v);
    const bad = Math.abs(b) > 1;
    rec("avlInsert", steps, bad ? 4 : 3, { root: t, roles: { w, ...(bad ? { z: id } : {}) } }, { ...vars, v: v.key, h: v.h, BF: b, ...(bad ? { z: v.key } : {}) }, [id], bad ? `${v.key}: BF = hR − hL = ${height(v.r)} − ${height(v.l)} = ${b} เกิน ±1 ตัวนี้คือ z (node แรกที่ไม่สมดุลเมื่อไล่ขึ้นจาก w)` : `${v.key}: สูง ${v.h}, BF = ${height(v.r)} − ${height(v.l)} = ${b} ยังสมดุล`);
    if (bad) {
      t = fix("avlInsert", steps, t, id, { y: 5, x: 6, rot: 7 }, vars, w, "single");
      rec("avlInsert", steps, 8, { root: t, roles: {} }, vars, [], "insert ใช้การหมุนครั้งเดียวก็ได้ต้นไม้ที่สมดุลทั้งต้น (ความสูงของ subtree กลับมาเท่าก่อน insert)");
      return steps;
    }
  }
  rec("avlInsert", steps, 2, { root: t, roles: {} }, vars, [], "ไล่ขึ้นถึง root แล้ว ทุก node สมดุล ไม่ต้องหมุน");
  return steps;
}

/** remove k (หน้า 19-34) ลบ node ที่มีสองลูกด้วย inorder successor ตามหน้า 25-28 tie = เลือก x เมื่อ y สูงเท่ากันสองข้าง */
export function remove(root: N | null, key: number, tie: Tie = "single"): Step<AvlState>[] {
  const steps: Step<AvlState>[] = [];
  const vars: Vars = { k: key, rotations: 0 };
  rec("avlRemove", steps, 0, { root, roles: {} }, vars, [], `remove ${key} ออกจาก AVL tree`);
  let u: N | null = root;
  while (u && u.key !== key) u = key < u.key ? u.l : u.r;
  if (!u) {
    rec("avlRemove", steps, 1, { root, roles: {} }, vars, [], `ไม่มี ${key} ในต้นไม้ ต้นไม้ไม่เปลี่ยน`);
    return steps;
  }
  rec("avlRemove", steps, 1, { root, roles: {} }, vars, [u.id], `หา node ที่เก็บ ${key} เจอ`);
  let t: N = root!;
  let target = u;
  if (u.l && u.r) {
    let s = u.r;
    while (s.l) s = s.l;
    const copy = replace(t, u.id, (v) => mk(v.id, s.key, v.l, v.r))!;
    rec("avlRemove", steps, 2, { root: copy, roles: {} }, { ...vars, successor: s.key }, [u.id, s.id], `${key} มีสองลูก จึงเอา inorder successor คือ ${s.key} (ตัวซ้ายสุดของ subtree ขวา) มาเก็บแทน แล้วลบ node ที่เคยเก็บ ${s.key} ซึ่งมีลูกไม่เกินหนึ่งตัว`);
    t = copy;
    target = s;
  }
  const parentPath = pathTo(t, target.id)!;
  const parentId = parentPath.length > 1 ? parentPath.at(-2)! : null;
  const child = target.l ?? target.r;
  const ghost: Ghost | undefined = parentId !== null ? { key: target.key, parent: parentId, side: find(t, parentId)!.l?.id === target.id ? "l" : "r" } : undefined;
  const spliced: N | null = parentId === null ? child : replace(t, parentId, (p) => (p.l?.id === target.id ? mk(p.id, p.key, child, p.r) : mk(p.id, p.key, p.l, child)));
  rec("avlRemove", steps, 3, { root: spliced, roles: {}, ghost }, { ...vars }, [], `ลบ node นั้นออก ${child ? `แล้วเอาลูก (${child.key}) ขึ้นมาแทน` : "ไม่มีลูกให้ต่อ"} ตอนนี้ยังไม่ได้ตรวจความสมดุล`);
  if (!spliced || parentId === null) {
    rec("avlRemove", steps, 4, { root: spliced, roles: {} }, vars, [], spliced ? "ลบ root ที่มีลูกเดียว ลูกกลายเป็น root ต้นไม้สมดุลอยู่แล้ว" : "ต้นไม้ว่าง (สูง −1)");
    return steps;
  }
  t = spliced;
  const up = [...parentPath.slice(0, -1)].reverse();
  for (const id of up) {
    const v = find(t, id)!;
    const b = bf(v);
    const bad = Math.abs(b) > 1;
    rec("avlRemove", steps, bad ? 6 : 5, { root: t, roles: bad ? { z: id } : {} }, { ...vars, v: v.key, h: v.h, BF: b, ...(bad ? { z: v.key } : {}) }, [id], bad ? `${v.key}: BF = ${height(v.r)} − ${height(v.l)} = ${b} เกิน ±1 ตัวนี้คือ z` : `${v.key}: สูง ${v.h}, BF = ${height(v.r)} − ${height(v.l)} = ${b} ยังสมดุล`);
    if (bad) {
      t = fix("avlRemove", steps, t, id, { y: 7, x: 8, rot: 9 }, vars, null, tie);
      if (id !== t.id) rec("avlRemove", steps, 10, { root: t, roles: {} }, vars, [], "หมุนแล้วความสูงของ subtree นี้อาจลดลง node ข้างบนจึงอาจไม่สมดุล ต้องตรวจต่อจนถึง root");
    }
  }
  rec("avlRemove", steps, 4, { root: t, roles: {} }, vars, [], "ตรวจถึง root แล้ว ต้นไม้เป็น AVL");
  return steps;
}
