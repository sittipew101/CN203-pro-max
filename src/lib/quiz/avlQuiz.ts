import { avlCode, bf, build, finalTree, height, insert, maxHeightFor, minLeaves, minNodes, remove, shape, tree, type AvlFn, type AvlState, type N, type Spec } from "../algorithms/avl";
import type { Step } from "../algorithms/step";
import { rng, shuffle } from "./rng";

// โจทย์ทุกข้อสร้างจากเอนจินใน avl.ts ไม่มีเฉลยที่เขียนมือ ทุกโจทย์ insert/remove เลือกเฉพาะกรณีที่ y ไม่มี BF 0
// (สไลด์ไม่ได้กำหนดว่าต้องเลือก x ตัวไหนในกรณีนั้น จึงไม่เอามาถาม)

export const AVL_KINDS = ["bf-of", "find-case", "spot-error", "order-lines", "do-it", "build-table", "exam-result", "exam-fill", "exam-min"] as const;
export type AvlKind = (typeof AVL_KINDS)[number];

interface Base { id: string; skill: string }
export interface BfOf extends Base { kind: "bf-of"; spec: Spec; node: number; options: number[]; answer: number }
export interface FindCase extends Base { kind: "find-case"; spec: Spec; w: number; z: number; y: number; x: number; answer: 1 | 2 | 3 | 4 }
export interface SpotError extends Base { kind: "spot-error"; spec: Spec; w: number; shown: Spec; shownIsCorrect: boolean }
export interface OrderLines extends Base { kind: "order-lines"; fn: AvlFn; shuffled: string[]; sorted: string[] }
export type Part = "succ" | "z" | "case" | "root";
export interface DoIt extends Base { kind: "do-it"; op: "insert" | "remove"; spec: Spec; k: number; shown: Spec; parts: Part[]; solution: Record<Part, number> & { y: number; x: number } }
export interface BuildTable extends Base { kind: "build-table"; keys: number[]; rows: [number, number][] }
export interface ExamResult extends Base { kind: "exam-result"; op: "insert" | "remove"; spec: Spec; k: number; variant: "preorder" | "rotations"; answer: number | number[]; source: string }
export interface ExamFill extends Base { kind: "exam-fill"; spec: Spec; values: number[]; target: number; names: Record<number, string>; answer: number }
export interface ExamMin extends Base { kind: "exam-min"; variant: "n-of-h" | "leaves-of-h" | "max-h" | "short-sub"; h: number; n?: number; answer: number; source: string }
export type Question = BfOf | FindCase | SpotError | OrderLines | DoIt | BuildTable | ExamResult | ExamFill | ExamMin;

export type Answer = { value: number } | { correct: boolean } | { lines: string[] } | { array: number[] } | { rows: number[][] };
export interface Result { ok: boolean; why: string }

const same = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y);
const list = (a: number[]) => `[${a.join(", ")}]`;
const pre = (n: N | null): number[] => (n ? [n.key, ...pre(n.l), ...pre(n.r)] : []);
const nodes = (n: N | null): N[] => (n ? [n, ...nodes(n.l), ...nodes(n.r)] : []);
const keyOf = (t: N | null, id: number) => nodes(t).find((n) => n.id === id)!.key;

function distinct(r: () => number, n: number, hi: number) {
  const s = new Set<number>();
  while (s.size < n) s.add(1 + Math.floor(r() * hi));
  return [...s];
}
const rotationStep = (steps: Step<AvlState>[]) => steps.find((s) => s.explain.startsWith("หมุน"));
const hasTie = (steps: Step<AvlState>[]) => steps.some((s) => s.explain.includes("สูงเท่ากัน"));
const zStep = (steps: Step<AvlState>[]) => steps.find((s) => s.state.roles.z !== undefined)!;

/** โจทย์ insert/remove ที่ไม่ชน tie และ (ถ้าขอ) ต้องหมุนอย่างน้อยหนึ่งครั้ง */
function scenario(r: () => number, op: "insert" | "remove", mustRotate: boolean) {
  for (let tries = 0; tries < 500; tries++) {
    const keys = distinct(r, 5 + Math.floor(r() * 6), 40);
    const t = build(keys);
    const k = op === "insert" ? 1 + Math.floor(r() * 40) : keys[Math.floor(r() * keys.length)];
    if (op === "insert" && keys.includes(k)) continue;
    const steps = op === "insert" ? insert(t, k) : remove(t, k);
    if (hasTie(steps) || (mustRotate && !rotationStep(steps))) continue;
    return { t: t!, k, steps };
  }
  throw new Error("ไม่พบโจทย์");
}

function plainBst(keys: number[]): Spec {
  const add = (s: Spec | null, k: number): Spec => (!s ? [k] : k < s[0] ? [s[0], add(s[1] ?? null, k), s[2] ?? null] : [s[0], s[1] ?? null, add(s[2] ?? null, k)]);
  return keys.reduce<Spec | null>((s, k) => add(s, k), null)!;
}

export function makeQuestion(kind: AvlKind, seed: number): Question {
  const r = rng(seed);
  const id = `${kind}:${seed}`;
  switch (kind) {
    case "bf-of": {
      const spec = plainBst(distinct(r, 6 + Math.floor(r() * 4), 30));
      const all = nodes(tree(spec)).filter((v) => Math.abs(bf(v)) <= 3);
      const n = all[Math.floor(r() * all.length)];
      return { kind, id, skill: "avl-bf", spec, node: n.key, options: [-3, -2, -1, 0, 1, 2, 3], answer: bf(n) };
    }
    case "find-case": {
      const { steps } = scenario(r, "insert", true);
      const z = zStep(steps);
      const rot = rotationStep(steps)!;
      return { kind, id, skill: "avl-case", spec: shape(z.state.root) as Spec, w: keyOf(z.state.root, z.state.roles.w!), z: rot.vars.z as number, y: rot.vars.y as number, x: rot.vars.x as number, answer: rot.vars.case as 1 | 2 | 3 | 4 };
    }
    case "spot-error": {
      const op = r() < 0.5 ? "insert" : "remove";
      const { steps } = scenario(r, op, true);
      const z = zStep(steps);
      const good = shape(finalTree(steps)) as Spec;
      const shownIsCorrect = r() < 0.5;
      let shown = good;
      if (!shownIsCorrect) {
        // สลับ key ของสอง node: รูปร่างยังเหมือนเดิมแต่ BST ผิดลำดับ
        const t = tree(good)!;
        const all = nodes(t);
        const a = Math.floor(r() * all.length);
        const b = (a + 1 + Math.floor(r() * (all.length - 1))) % all.length;
        const keys = all.map((n) => n.key);
        [keys[a], keys[b]] = [keys[b], keys[a]];
        const swapped = new Map(all.map((n, i) => [n.id, keys[i]]));
        const re = (n: N | null): Spec | null => (n ? [swapped.get(n.id)!, re(n.l), re(n.r)] : null);
        shown = re(t) as Spec;
      }
      const w = z.state.roles.w;
      return { kind, id, skill: "avl-rotate", spec: shape(z.state.root) as Spec, w: w !== undefined ? keyOf(z.state.root, w) : -1, shown, shownIsCorrect };
    }
    case "order-lines": {
      const fn: AvlFn = r() < 0.5 ? "avlInsert" : "avlRemove";
      const sorted = avlCode[fn].slice(1).map((l) => l.replace(/\s*\/\/.*$/, "").trimEnd());
      return { kind, id, skill: "avl-code", fn, shuffled: shuffle(r, sorted), sorted };
    }
    case "do-it": {
      const op = r() < 0.5 ? "insert" : "remove";
      const { t, k, steps } = scenario(r, op, true);
      const rot = rotationStep(steps)!;
      const c = rot.vars.case as number;
      const succ = steps.find((s) => s.vars.successor !== undefined)?.vars.successor as number | undefined;
      const parts: Part[] = [...(succ !== undefined ? (["succ"] as Part[]) : []), "z", "case", "root"];
      const shownStep = op === "insert" ? zStep(steps) : steps.find((s) => s.line === 3)!;
      return { kind, id, skill: "avl-do", op, spec: shape(t) as Spec, k, shown: shape(shownStep.state.root) as Spec, parts, solution: { succ: succ ?? -1, z: rot.vars.z as number, case: c, root: (c <= 2 ? rot.vars.y : rot.vars.x) as number, y: rot.vars.y as number, x: rot.vars.x as number } };
    }
    case "build-table": {
      const keys = distinct(r, 6 + Math.floor(r() * 3), 30);
      let t: N | null = null;
      const rows = keys.map((k) => { t = finalTree(insert(t, k)); return [t!.key, t!.h] as [number, number]; });
      return { kind, id, skill: "avl-build", keys, rows };
    }
    case "exam-result": {
      const op = r() < 0.5 ? "insert" : "remove";
      const { t, k, steps } = scenario(r, op, r() < 0.8);
      const variant = op === "remove" && r() < 0.3 ? "rotations" : "preorder";
      const source = op === "insert" ? "แนวกลางภาค 1/2548 ข้อ 4ก, 1/2552 ข้อ 5ก, 2/2561 ข้อ 5ข" : "แนวกลางภาค 1/2548 ข้อ 4ข, 1/2552 ข้อ 5ข, 2/2565 ข้อ 3ข";
      return { kind, id, skill: "avl-result", op, spec: shape(t) as Spec, k, variant, answer: variant === "rotations" ? (steps.at(-1)!.vars.rotations as number) : pre(finalTree(steps)), source };
    }
    case "exam-fill": {
      const n = 8 + Math.floor(r() * 5);
      const t = build(shuffle(r, Array.from({ length: n }, (_, i) => i + 1)))!;
      const values = distinct(r, n, 90).sort((a, b) => a - b);
      const target = 1 + Math.floor(r() * n);
      const names: Record<number, string> = {};
      pre(t).forEach((key, i) => (names[key] = String.fromCharCode(65 + i)));
      return { kind, id, skill: "avl-fill", spec: shape(t) as Spec, values, target, names, answer: values[target - 1] };
    }
    case "exam-min": {
      const variant = (["n-of-h", "leaves-of-h", "max-h", "short-sub"] as const)[Math.floor(r() * 4)];
      const h = 3 + Math.floor(r() * 6);
      if (variant === "max-h") {
        const n = minNodes(h) + Math.floor(r() * (minNodes(h + 1) - minNodes(h)));
        return { kind, id, skill: "avl-minnodes", variant, h, n, answer: maxHeightFor(n), source: "แนวกลางภาค 2/2565 ข้อ 4ก" };
      }
      if (variant === "short-sub") return { kind, id, skill: "avl-minnodes", variant, h, n: minNodes(h), answer: minNodes(h - 2), source: "แนวกลางภาค 2/2565 ข้อ 4ข" };
      return { kind, id, skill: "avl-minnodes", variant, h, answer: variant === "n-of-h" ? minNodes(h) : minLeaves(h), source: variant === "n-of-h" ? "Hw03 ข้อ 2(ค), กลางภาค 1/2552 ข้อ 4" : "Hw03 ข้อ 1" };
    }
  }
}

/** บอกว่าคำตอบที่ผิดตรงกับความผิดพลาดแบบไหน ไม่งั้นบอกตำแหน่งแรกที่ต่าง */
function diagnose(q: ExamResult, a: Answer): string {
  if (q.variant === "rotations") return "ที่ตอบมาไม่ตรง นับรอบการหมุนของ z ทุกตัวที่เจอระหว่างไล่ขึ้น (single หรือ double นับเป็น 1)";
  const got = "array" in a ? a.array : [];
  const t = tree(q.spec);
  const steps = q.op === "insert" ? insert(t, q.k) : remove(t, q.k);
  const first = steps.find((s) => s.explain.startsWith("หมุน"));
  const before = steps.find((s) => s.state.roles.z !== undefined || s.line === 3);
  if (!same(got, q.answer) && same(got, pre((before ?? steps[0]).state.root))) return "ที่ตอบคือต้นไม้ก่อนหมุน คุณไม่ได้ rebalance ให้ครบ";
  if (first && q.op === "remove" && same(got, pre(first.state.root)) ) return "ที่ตอบคือต้นไม้หลังหมุนรอบแรก แต่ remove ต้องตรวจต่อถึง root อาจมี z ตัวต่อไป";
  const i = got.findIndex((v, k) => v !== (q.answer as number[])[k]);
  return got.length !== (q.answer as number[]).length ? `จำนวน key ไม่ตรง (ต้องมี ${(q.answer as number[]).length} ตัว)` : `ตัวที่ ${i + 1} ใน preorder ต่างจากเฉลย (คุณตอบ ${got[i]} เฉลยคือ ${(q.answer as number[])[i]})`;
}

const caseWord = (c: number) => ({ 1: "ขวา-ขวา (single)", 2: "ซ้าย-ซ้าย (single)", 3: "ขวา-ซ้าย (double)", 4: "ซ้าย-ขวา (double)" })[c];

/** ตรวจทีละ part ของ do-it */
export function checkPart(q: DoIt, i: number, a: { value: number }): Result {
  const p = q.parts[i];
  const s = q.solution;
  const ok = a.value === s[p];
  if (p === "succ") return { ok, why: ok ? `ถูก ${s.succ} คือ inorder successor` : `ต้องเป็น inorder successor คือตัวซ้ายสุดของ subtree ขวาของ ${q.k} ซึ่งคือ ${s.succ}` };
  if (p === "z") return { ok, why: ok ? `ถูก z = ${s.z} คือ node แรกที่ BF เกิน ±1 เมื่อไล่ขึ้น` : `z คือ node แรกที่ BF เป็น ±2 เมื่อไล่ขึ้นจาก${q.op === "insert" ? "ที่ใส่ node ใหม่" : "ตำแหน่งที่ลบ"} ตัวที่ถูกคือ ${s.z} (y = ${s.y}, x = ${s.x})` };
  if (p === "case") return { ok, why: ok ? `ถูก case ${s.case}: ${caseWord(s.case)}` : `z=${s.z} → y=${s.y} → x=${s.x} เอียงแบบ ${caseWord(s.case)} จึงเป็น case ${s.case} (single เมื่อสองก้าวเอียงทางเดียวกัน double เมื่อหักกลับ)` };
  return { ok, why: ok ? `ถูก ${s.root} ขึ้นเป็นรากของ subtree นี้` : `${s.case <= 2 ? "single rotation: y" : "double rotation: x"} ขึ้นเป็นราก ในข้อนี้คือ ${s.root}` };
}

export function check(q: Question, a: Answer): Result {
  const val = "value" in a ? a.value : NaN;
  switch (q.kind) {
    case "bf-of": {
      const n = nodes(tree(q.spec)).find((v) => v.key === q.node)!;
      return { ok: val === q.answer, why: `BF = h_R − h_L ของ ${q.node}: ขวาสูง ${height(n.r)} ซ้ายสูง ${height(n.l)} (ไม่มี subtree = −1) ได้ ${height(n.r)} − (${height(n.l)}) = ${q.answer}` };
    }
    case "find-case":
      return { ok: val === q.answer, why: `z = ${q.z} (node แรกที่ BF เกิน ±1 จาก ${q.w} ขึ้นไป) y = ${q.y}, x = ${q.x} เอียงแบบ ${caseWord(q.answer)} จึงเป็น case ${q.answer}` };
    case "spot-error": {
      const ok = "correct" in a && a.correct === q.shownIsCorrect;
      const why = q.shownIsCorrect ? "ภาพนี้ถูก: หมุนแล้วทุก node มี BF −1, 0 หรือ +1 และ inorder ยังเรียงจากน้อยไปมาก" : "ภาพนี้ผิด: key ของสอง node สลับที่กัน inorder ไม่เรียงแล้ว การหมุนไม่เปลี่ยนลำดับ inorder จึงไม่ใช่ BST";
      return { ok, why };
    }
    case "order-lines":
      return { ok: "lines" in a && same(a.lines, q.sorted), why: `ลำดับที่ถูก: ${q.sorted.map((l) => l.trim()).join(" → ")}` };
    case "do-it":
      return { ok: false, why: "ข้อนี้ตรวจทีละจังหวะ" };
    case "build-table": {
      const ok = "rows" in a && same(a.rows, q.rows);
      const bad = "rows" in a ? q.rows.findIndex((row, i) => !same(a.rows[i], row)) : 0;
      return { ok, why: ok ? "ถูกทุกแถว" : `แถวที่ ${bad + 1} (insert ${q.keys[bad]}) ควรได้ root ${q.rows[bad][0]} สูง ${q.rows[bad][1]} ถ้าไม่แน่ใจให้ไล่ทีละ insert: ใส่ leaf, ตรวจ BF ขึ้นถึง root, หมุนถ้ามี z` };
    }
    case "exam-result": {
      const ok = Array.isArray(q.answer) ? "array" in a && same(a.array, q.answer) : val === q.answer;
      const what = q.variant === "rotations" ? `จำนวนครั้งที่หมุน = ${q.answer}` : `preorder ของต้นไม้ที่ได้ = ${list(q.answer as number[])}`;
      const how = q.op === "insert" ? "insert: ใส่ leaf แล้วไล่ BF ขึ้น หา z ตัวแรก หมุนครั้งเดียว" : "remove: ถ้ามีสองลูกใช้ inorder successor แล้วไล่ BF ขึ้นถึง root หมุนทุกครั้งที่เจอ z";
      if (ok) return { ok, why: `${what}. ${how}` };
      return { ok, why: `${diagnose(q, a)} ${what}. ${how}` };
    }
    case "exam-fill":
      return { ok: val === q.answer, why: `AVL ก็เป็น BST: เรียง node ตาม inorder (ซ้าย พ่อ ขวา) แล้วใส่ key จากน้อยไปมากตามลำดับ node ${q.names[q.target]} เป็นลำดับที่ ${q.target} ใน inorder จึงได้ ${q.answer}` };
    case "exam-min": {
      let why: string;
      if (q.variant === "n-of-h") why = `N(h) = N(h−1) + N(h−2) + 1 โดย N(0)=1, N(1)=2 ไล่ได้ N(${q.h}) = ${q.answer}`;
      else if (q.variant === "leaves-of-h") why = `L(h) = L(h−1) + L(h−2) โดย L(0)=1, L(1)=1 ไล่ได้ L(${q.h}) = ${q.answer}`;
      else if (q.variant === "max-h") why = `ความสูง h ต้องการ node อย่างน้อย N(h) ตัว หา h ที่ใหญ่สุดที่ N(h) ≤ ${q.n}: N(${q.answer}) = ${minNodes(q.answer)} ≤ ${q.n} และ N(${q.answer + 1}) = ${minNodes(q.answer + 1)} > ${q.n} จึงสูงสุด ${q.answer}`;
      else why = `สูง ${q.h} ที่มี node น้อยสุด root มี subtree สูง ${q.h - 1} กับ ${q.h - 2} ตัวที่เตี้ยกว่าคือ N(${q.h - 2}) = ${q.answer}`;
      return { ok: val === q.answer, why };
    }
  }
}

export const SKILL_KINDS: Record<string, AvlKind[]> = {
  "avl-concepts": [], // ซ่อมด้วยแฟลชการ์ด
  "avl-bf": ["bf-of"],
  "avl-case": ["find-case", "do-it"],
  "avl-rotate": ["spot-error", "do-it"],
  "avl-code": ["order-lines"],
  "avl-do": ["do-it"],
  "avl-build": ["build-table"],
  "avl-result": ["exam-result"],
  "avl-fill": ["exam-fill"],
  "avl-minnodes": ["exam-min"],
};
export const SKILL_LABEL: Record<string, string> = {
  "avl-concepts": "ความหมายและสูตรของ AVL",
  "avl-bf": "การคำนวณ BF",
  "avl-case": "เลือก case ของการหมุน",
  "avl-rotate": "ผลหลังหมุน",
  "avl-code": "ลำดับขั้นตอนของ insert/remove",
  "avl-do": "ทำ insert/remove เองทีละจังหวะ",
  "avl-build": "สร้าง AVL จากลำดับ key",
  "avl-result": "ผลของ insert/remove แนวข้อสอบ",
  "avl-fill": "ใส่ key ลงรูปร่าง AVL",
  "avl-minnodes": "จำนวน node/leaf น้อยสุดตามความสูง",
};
