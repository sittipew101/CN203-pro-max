import type { Step } from "../algorithms/step";
import { bBuild, bDelete, bFinal, bHeight, bInsert, bNodes, bSearch, bShape, bWhyInvalid, btreeCode, type BN, type BSpec, type Key, type SB } from "../algorithms/btree";
import { maxHeight, maxKeys, minKeys } from "../algorithms/btreeMath";
import { rng, shuffle } from "./rng";

// โจทย์ทุกข้อสร้างจากเอนจินใน btree.ts ไม่มีเฉลยที่เขียนมือ key เป็นตัวเลขเพื่อให้พิมพ์ตอบง่าย
// delete ทำตาม pseudocode ใน PDF (ลองซ้ายก่อนขวา, predecessor ก่อน successor) จึงไม่มีกรณีกำกวมให้เลี่ยง

export const BTREE_KINDS = ["is-valid", "split-key", "which-case", "spot-error", "order-lines", "do-it", "build-table", "exam-final", "exam-count", "exam-nh", "exam-order"] as const;
export type BKind = (typeof BTREE_KINDS)[number];

interface Base { id: string; skill: string }
export interface Shown { label: string; spec: BSpec; mark?: Key }
export interface Choice extends Base { kind: "is-valid" | "split-key" | "which-case" | "spot-error" | "exam-count" | "exam-order"; source?: string; prompt: string; trees: Shown[]; options: string[]; answer: number; whys: string[] }
export interface Part { prompt: string; options: string[]; answer: number; whys: string[] }
export interface DoIt extends Base { kind: "do-it"; prompt: string; trees: Shown[]; parts: Part[] }
export type CodeName = "insert" | "insertNonfull" | "delete" | "splitChild";
export interface OrderLines extends Base { kind: "order-lines"; fn: CodeName; title: string; shuffled: string[]; sorted: string[] }
export interface BuildTable extends Base { kind: "build-table"; t: number; keys: number[]; rows: [number, number][]; notes: string[] }
export interface ExamFinal extends Base { kind: "exam-final"; source: string; t: number; op: "insert" | "delete"; spec: BSpec; k: number; answer: number[]; before: number[]; mid: number[][] }
export interface ExamNh extends Base { kind: "exam-nh"; source: string; prompt: string; trees?: Shown[]; answer: number; why: string }
export type Question = Choice | DoIt | OrderLines | BuildTable | ExamFinal | ExamNh;
export type Answer = { value: number } | { lines: string[] } | { array: number[] } | { rows: number[][] };
export interface Result { ok: boolean; why: string }

const same = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y);
/** key ทุกตัวของต้นไม้แบบ preorder: key ของ node (ซ้ายไปขวา) แล้วต่อด้วยลูกซ้ายไปขวา */
export const preorder = (t: BN | null): number[] => (t ? [...(t.keys as number[]), ...t.kids.flatMap(preorder)] : []);
const keysOf = (t: BN | null): number[] => bNodes(t).flatMap((n) => n.keys as number[]);
const countCode = (steps: Step<SB>[], ...codes: string[]) => steps.filter((s) => codes.includes(s.code)).length;
export const FN_LABEL = { insert: "insert", delete: "delete" } as const;

function distinct(r: () => number, n: number, hi: number) {
  const s = new Set<number>();
  while (s.size < n) s.add(1 + Math.floor(r() * hi));
  return [...s];
}
function randomTree(r: () => number, t: number): BN {
  const n = 2 * t + 3 + Math.floor(r() * 12);
  let root: BN | null = null;
  for (const k of distinct(r, n, 60)) root = bFinal(bInsert(root, t, k));
  return root!;
}

/** โจทย์ insert/delete ที่ (ถ้าขอ) ต้องมี operation พิเศษ (split, transfer, fusion) ระหว่างทาง */
function scenario(r: () => number, op: "insert" | "delete", must: boolean, t = 2 + Math.floor(r() * 2)) {
  for (let tries = 0; tries < 800; tries++) {
    const root = randomTree(r, t);
    const ks = keysOf(root);
    const k = op === "insert" ? 1 + Math.floor(r() * 60) : ks[Math.floor(r() * ks.length)];
    if (op === "insert" && ks.includes(k)) continue;
    const steps = op === "insert" ? bInsert(root, t, k) : bDelete(root, t, k);
    if (must && !steps.some((s) => ["splitChild", "keyFromLeft", "keyFromRight", "joinNodes", "delPred", "delSucc"].includes(s.code))) continue;
    return { t, root, k, steps };
  }
  throw new Error("ไม่พบโจทย์");
}

const swap2 = (r: () => number, spec: BSpec): BSpec => {
  const c = bBuild(spec)!;
  const multi = bNodes(c).filter((n) => n.keys.length >= 2);
  if (!multi.length) return spec;
  const n = multi[Math.floor(r() * multi.length)];
  [n.keys[0], n.keys[1]] = [n.keys[1], n.keys[0]];
  return bShape(c) as BSpec;
};

function corrupt(r: () => number, root: BN, t: number): BSpec {
  const c = bBuild(bShape(root) as BSpec)!;
  const ns = bNodes(c);
  const kind = Math.floor(r() * 4);
  if (kind === 0) return swap2(r, bShape(root) as BSpec);
  if (kind === 1) { const n = ns[Math.floor(r() * ns.length)]; let x = 100; while (n.keys.length < 2 * t) n.keys.push(x++); return bShape(c) as BSpec; }
  if (kind === 2 && t >= 3) { const small = ns.filter((n) => n !== c && n.keys.length >= t - 1); const n = small[Math.floor(r() * small.length)]; n.keys.length = Math.max(1, t - 2); return bShape(c) as BSpec; }
  const withKids = ns.filter((n) => n.kids.length);
  const n = withKids[Math.floor(r() * withKids.length)];
  n.kids.pop();
  return bShape(c) as BSpec;
}

const CASES = [
  ["leaf", "k อยู่ในใบ: ลบที่ใบได้เลย"],
  ["3a", "3a: เอา predecessor มาแทน k"],
  ["3b", "3b: เอา successor มาแทน k"],
  ["3c", "3c: รวม y กับ z แล้วลบ k"],
  ["transfer-left", "transfer จาก sibling ซ้าย"],
  ["transfer-right", "transfer จาก sibling ขวา"],
  ["fusion-left", "fusion กับ sibling ซ้าย"],
  ["fusion-right", "fusion กับ sibling ขวา"],
] as const;

export function makeQuestion(kind: BKind, seed: number): Question {
  const r = rng(seed);
  const id = `${kind}:${seed}`;
  switch (kind) {
    case "is-valid": {
      const t = 2 + Math.floor(r() * 2);
      const root = randomTree(r, t);
      const spec = r() < 0.5 ? corrupt(r, root, t) : (bShape(root) as BSpec);
      const why = bWhyInvalid(bBuild(spec), t);
      return { kind, id, skill: "btree-valid", prompt: `ต้นไม้นี้เป็น B-tree ที่ minimum degree t = ${t} ไหม (node ที่ไม่ใช่ root มี ${t - 1} ถึง ${2 * t - 1} key, key เรียงตาม search tree, internal node มีลูกครบ, ใบอยู่ชั้นเดียวกัน)`, trees: [{ label: "ต้นไม้", spec }], options: ["ถูก", "ไม่ถูก"], answer: why ? 1 : 0, whys: why ? [`ไม่ใช่ ${why}`, `ถูก ${why}`] : ["ถูก ทุก node อยู่ในขอบเขต key เรียงและช่วงถูก และใบลึกเท่ากัน", "ไม่ใช่ ตรวจตามนิยามหน้า 3-6 แล้วต้นไม้นี้ผ่านทุกข้อ"] };
    }
    case "split-key": {
      const t = 2 + Math.floor(r() * 4);
      const keys = distinct(r, 2 * t - 1, 90).sort((a, b) => a - b);
      return {
        kind, id, skill: "btree-split",
        prompt: `t = ${t}: node y เต็ม มี 2t − 1 = ${2 * t - 1} key (${keys.join(" ")}) ตอน B-Tree-Split-Child key ไหนขึ้นไปหา x`,
        trees: [], options: keys.map(String), answer: t - 1,
        whys: keys.map((k, i) => (i === t - 1 ? `ถูก ${k} คือ key_t[y] (ตัวที่ ${t}) ซ้ายเหลือ ${t - 1} ตัว ขวาเหลือ ${t - 1} ตัว (สไลด์หน้า 18-19)` : `ไม่ใช่ ${k} คือตัวที่ ${i + 1} ตัวที่ขึ้นคือ key_t = ตัวที่ ${t} ถ้าขึ้น ${k} ซ้ายจะเหลือ ${i} ตัว ขวา ${2 * t - 2 - i} ตัว ไม่เท่ากัน`)),
      };
    }
    case "which-case": {
      for (let tries = 0; tries < 400; tries++) {
        const { t, root, k, steps } = scenario(r, "delete", false);
        const d = steps.find((s) => s.vars.case !== undefined || (s.vars.act !== undefined && s.vars.act !== "descend"));
        if (!d) continue;
        const key = (d.vars.case ?? d.vars.act) as string;
        const ai = CASES.findIndex(([c]) => c === key);
        if (ai < 0) continue;
        const others = shuffle(r, CASES.map((_, i) => i).filter((i) => i !== ai)).slice(0, 3);
        const idx = shuffle(r, [ai, ...others]);
        return {
          kind, id, skill: "btree-del",
          prompt: `B-tree t = ${t} ลบ ${k} ตาม B-TREE-DEL-NONMIN ทำตั้งแต่ root ลงมา การกระทำแรกที่ไม่ใช่แค่ "ลงต่อ" คืออะไร (ลองซ้ายก่อนขวา, predecessor ก่อน successor ตาม PDF)`,
          trees: [{ label: "ก่อนลบ", spec: bShape(root) as BSpec, mark: k }], options: idx.map((i) => CASES[i][1]), answer: idx.indexOf(ai),
          whys: idx.map((i) => (i === ai ? `ถูก ${d.explain}` : `ไม่ใช่ ที่ถูกคือ "${CASES[ai][1]}" เพราะ ${d.explain}`)),
        };
      }
      throw new Error("ไม่พบโจทย์");
    }
    case "spot-error": {
      const op = r() < 0.5 ? "insert" : "delete";
      const { t, root, k, steps } = scenario(r, op, true);
      const good = bShape(bFinal(steps)) as BSpec | null;
      const before = bShape(root) as BSpec;
      const wrongs: { spec: BSpec; why: string }[] = [];
      if (good && !same(good, before)) wrongs.push({ spec: before, why: `ผิด รูปนี้เหมือนต้นไม้ก่อน ${op} ${k} ไม่มีอะไรเปลี่ยน` });
      if (good) { const sw = swap2(r, good); if (!same(sw, good)) wrongs.push({ spec: sw, why: "ผิด key ใน node หนึ่งไม่เรียงจากน้อยไปมาก" }); }
      if (good && op === "insert") { const c = bBuild(good)!; const lf = bNodes(c).find((n) => n.keys.includes(k)); if (lf && lf.keys.length > 1) { lf.keys.splice(lf.keys.indexOf(k), 1); wrongs.push({ spec: bShape(c) as BSpec, why: `ผิด ไม่เจอ ${k} ในต้นไม้ ${k} ที่ใส่ต้องอยู่ในต้นไม้` }); } }
      const bad = wrongs.length && r() < 0.6 ? wrongs[Math.floor(r() * wrongs.length)] : null;
      const shown = bad ? bad.spec : good!;
      return { kind, id, skill: "btree-result", prompt: `B-tree t = ${t}: ${op} ${k} ลงต้นไม้ซ้าย (ตาม pseudocode ในไฟล์) ผลที่มีคนวาดมา (ขวา) ถูกต้องไหม`, trees: [{ label: "ก่อน", spec: before }, { label: "ผลที่วาดมา", spec: shown }], options: ["ถูกต้อง", "มีจุดผิด"], answer: bad ? 1 : 0, whys: bad ? [`ไม่ใช่ ${bad.why}`, `ถูก ${bad.why}`] : ["ถูก ตรงกับผลของเอนจินทุก node", "ไม่ใช่ ผลที่วาดมาตรงกับผลจริง"] };
    }
    case "order-lines": {
      const fn = (["insert", "insertNonfull", "delete", "splitChild"] as const)[Math.floor(r() * 4)];
      const sorted = btreeCode[fn].slice(1).map(String);
      let sh = shuffle(r, sorted);
      if (same(sh, sorted)) sh = [...sorted].reverse();
      return { kind, id, skill: "btree-code", fn, title: String(btreeCode[fn][0]).split("(")[0], shuffled: sh, sorted };
    }
    case "do-it": {
      const op = r() < 0.5 ? "insert" : "delete";
      const { t, root, k, steps } = scenario(r, op, true);
      const final = bFinal(steps);
      const rootKeys = (x: BN | null) => (x ? x.keys.join(" ") : "ว่าง");
      const cand = new Set<string>([rootKeys(final), rootKeys(root)]);
      const extra = keysOf(root);
      while (cand.size < 4) cand.add(extra[Math.floor(r() * extra.length)] + (r() < 0.5 ? "" : ` ${extra[Math.floor(r() * extra.length)]}`));
      const rootOpts = shuffle(r, [...cand]);
      const cnt = (label: string, a: number, why: string): Part => {
        const c = Math.min(a, 3);
        return { prompt: label, options: ["0 ครั้ง", "1 ครั้ง", "2 ครั้ง", "3 ครั้งขึ้นไป"], answer: c, whys: [0, 1, 2, 3].map((i) => (i === c ? `ถูก ${why} (ได้ ${a} ครั้ง)` : `ไม่ใช่ ${why} (ได้ ${a} ครั้ง)`)) };
      };
      const parts: Part[] = [];
      if (op === "insert") parts.push(cnt("เกิด split (B-Tree-Split-Child) กี่ครั้ง", countCode(steps, "splitChild"), "นับทุกครั้งที่ลงไปเจอ node เต็ม (รวม root)"));
      else {
        parts.push(cnt("เกิด transfer (KEY-FROM-LEFT/RIGHT) กี่ครั้ง", countCode(steps, "keyFromLeft", "keyFromRight"), "นับตามที่ pseudocode เรียก"));
        parts.push(cnt("เกิด fusion (JOIN-NODES) กี่ครั้ง", countCode(steps, "joinNodes"), "นับตามที่ pseudocode เรียก"));
      }
      parts.push({ prompt: "หลังเสร็จ root มี key อะไร", options: rootOpts, answer: rootOpts.indexOf(rootKeys(final)), whys: rootOpts.map((o) => (o === rootKeys(final) ? `ถูก root คือ (${o})` : `ไม่ใช่ root หลังเสร็จคือ (${rootKeys(final)})`)) });
      const h = bHeight(final);
      const hopts = [0, 1, 2, 3].map(String);
      parts.push({ prompt: "ความสูงของต้นไม้หลังเสร็จ (ต้นไม้ node เดียวสูง 0)", options: hopts, answer: h, whys: hopts.map((o) => (+o === h ? `ถูก สูง ${h}${h !== bHeight(root) ? ` (เดิมสูง ${bHeight(root)} ความสูงเปลี่ยนเมื่อ root ถูก split หรือถูกรวมจน key หมด)` : " (ไม่เปลี่ยน)"}` : `ไม่ใช่ หลังเสร็จสูง ${h}`)) });
      return { kind, id, skill: "btree-do", prompt: `B-tree t = ${t}: ${op} ${k} ลงต้นไม้นี้ ตอบทีละคำถาม`, trees: [{ label: "ก่อน", spec: bShape(root) as BSpec, mark: k }], parts };
    }
    case "build-table": {
      const t = 2 + Math.floor(r() * 2);
      const keys = distinct(r, 7, 30);
      let root: BN | null = null;
      const rows: [number, number][] = [];
      const notes: string[] = [];
      for (const k of keys) {
        const steps = bInsert(root, t, k);
        root = bFinal(steps);
        rows.push([bNodes(root).length, bHeight(root)]);
        const sp = countCode(steps, "splitChild");
        notes.push(sp ? `split ${sp} ครั้ง` : "ไม่ split");
      }
      return { kind, id, skill: "btree-build", t, keys, rows, notes };
    }
    case "exam-final": {
      const op = r() < 0.5 ? "insert" : "delete";
      const { t, root, k, steps } = scenario(r, op, true);
      return { kind, id, skill: "btree-exam", source: op === "delete" ? "แนว Hw06 ข้อ 2-4 (ปลายภาค 2548/2549): ลบ key ตาม pseudocode" : "แนวสไลด์หน้า 28-31: insert แบบ single pass", t, op, spec: bShape(root) as BSpec, k, answer: preorder(bFinal(steps)), before: preorder(root), mid: steps.map((s) => preorder(s.state.root)) };
    }
    case "exam-count": {
      const op = r() < 0.5 ? "insert" : "delete";
      const { t, root, k, steps } = scenario(r, op, true);
      const w = op === "insert" ? "split" : r() < 0.5 ? "fusion" : "transfer";
      const a = Math.min(countCode(steps, ...(w === "split" ? ["splitChild"] : w === "fusion" ? ["joinNodes"] : ["keyFromLeft", "keyFromRight"])), 4);
      return { kind, id, skill: "btree-exam", source: "แนวข้อสอบ: นับ operation", prompt: `B-tree t = ${t}: ${op} ${k} ลงต้นไม้นี้ เกิด ${w} กี่ครั้ง`, trees: [{ label: "ต้นไม้", spec: bShape(root) as BSpec, mark: k }], options: ["0", "1", "2", "3", "4"], answer: a, whys: ["0", "1", "2", "3", "4"].map((o) => (+o === a ? `ถูก ${w} ${a} ครั้ง ตามที่ pseudocode เรียกใน ${op}` : `ไม่ใช่ ${w} เกิด ${a} ครั้ง`)) };
    }
    case "exam-nh": {
      const v = Math.floor(r() * 4);
      const t = 2 + Math.floor(r() * 4);
      if (v === 0) { const h = 1 + Math.floor(r() * 3); return { kind, id, skill: "btree-height", source: "แนว Hw05 ข้อ 1 (ปลายภาค 2552)", prompt: `B-tree minimum degree t = ${t} สูง h = ${h} เก็บ item ได้มากที่สุดกี่ตัว`, answer: maxKeys(t, h), why: `ทุก node เต็ม (2t − 1 = ${2 * t - 1} key): (2t)^(h+1) − 1 = ${2 * t}^${h + 1} − 1 = ${maxKeys(t, h)}` }; }
      if (v === 1) { const h = 1 + Math.floor(r() * 4); return { kind, id, skill: "btree-height", source: "แนวสไลด์หน้า 10-11", prompt: `B-tree minimum degree t = ${t} สูง h = ${h} เก็บ key ได้น้อยที่สุดกี่ตัว`, answer: minKeys(t, h), why: `root 1 key ที่เหลือ t − 1 = ${t - 1} key: n ≥ 2t^h − 1 = 2·${t}^${h} − 1 = ${minKeys(t, h)}` }; }
      if (v === 2) { const n = [1000, 50000, 1000000, 20000000][Math.floor(r() * 4)] + Math.floor(r() * 50); const h = maxHeight(n, t); return { kind, id, skill: "btree-height", source: "แนว Hw05 ข้อ 2 (ปลายภาค 2555)", prompt: `เก็บข้อมูล ${n.toLocaleString("en-US")} ตัวใน B-tree ที่ minimum degree t = ${t} ความสูงมากที่สุดที่เป็นไปได้ (h_max) คือเท่าไร`, answer: h, why: `h ≤ log_${t}((n+1)/2) = log_${t}(${((n + 1) / 2).toLocaleString("en-US")}) และ h เป็นจำนวนเต็มจึงปัดลงเป็น ${h} (ตรวจ: ${t}^${h} ≤ ${((n + 1) / 2).toLocaleString("en-US")} < ${t}^${h + 1})` }; }
      const tv = 2 + Math.floor(r() * 2);
      const rt = randomTree(r, tv);
      const ks = keysOf(rt);
      const key = r() < 0.8 ? ks[Math.floor(r() * ks.length)] : 61 + Math.floor(r() * 5);
      const st = bSearch(rt, tv, key);
      const reads = st[st.length - 1].vars.read as number;
      return { kind, id, skill: "btree-height", source: "แนวสไลด์หน้า 13-16: นับ disk-read ของ search", prompt: `B-tree t = ${tv} ตามรูป (สูง ${bHeight(rt)}) search ${key} ต้อง disk-read กี่ครั้ง (root อยู่ใน memory แล้ว ไม่นับ)`, trees: [{ label: "ต้นไม้", spec: bShape(rt) as BSpec, mark: key }], answer: reads, why: `ลงจาก root ชั้นละหนึ่ง node นับ disk-read ทุกครั้งที่ลงลูก ได้ ${reads} ครั้ง ${st[st.length - 1].vars.found ? "(เจอแล้วหยุดทันที จึงอาจน้อยกว่าความสูง)" : "(ไม่เจอ ต้องลงจนถึงใบ)"}` };
    }
    case "exam-order": {
      for (let tries = 0; tries < 400; tries++) {
        const n = 8 + Math.floor(r() * 5);
        const base = Array.from({ length: n }, (_, i) => i + 1);
        const a = r() < 0.5 ? base : shuffle(r, base);
        const b = shuffle(r, base);
        if (same(a, b)) continue;
        const t = 2;
        const run = (xs: number[]) => { let rt: BN | null = null; for (const x of xs) rt = bFinal(bInsert(rt, t, x)); return rt; };
        const ha = bHeight(run(a)), hb = bHeight(run(b));
        if (ha === hb) continue;
        const ans = ha < hb ? 0 : 1;
        return { kind, id, skill: "btree-exam", source: "แนว Hw06 ข้อ 1 (ปลายภาค 2555)", prompt: `ใส่ key 1 ถึง ${n} ลง B-tree ที่ t = 2 ได้ 2 แบบ แบบที่ 1: ${a.join(", ")} แบบที่ 2: ${b.join(", ")} เลือกแบบไหนจึงค้นข้อมูลได้ดีกว่า (ต้นไม้เตี้ยกว่า)`, trees: [], options: ["แบบที่ 1", "แบบที่ 2"], answer: ans, whys: [0, 1].map((i) => (i === ans ? `ถูก แบบที่ ${i + 1} ได้ต้นไม้สูง ${i ? hb : ha} ส่วนอีกแบบสูง ${i ? ha : hb} ต้นไม้ที่เตี้ยกว่าอ่านดิสก์น้อยกว่า` : `ไม่ใช่ แบบที่ ${i + 1} ได้ต้นไม้สูง ${i ? hb : ha} ซึ่งสูงกว่า (อีกแบบสูง ${i ? ha : hb})`)) };
      }
      throw new Error("ไม่พบโจทย์");
    }
  }
}

export function check(q: Question, a: Answer): Result {
  switch (q.kind) {
    case "is-valid": case "split-key": case "which-case": case "spot-error": case "exam-count": case "exam-order": {
      const v = "value" in a ? a.value : -1;
      return { ok: v === q.answer, why: q.whys[v] ?? "" };
    }
    case "do-it": return { ok: false, why: "ตอบทีละส่วน ใช้ checkPart" };
    case "order-lines": {
      const lines = "lines" in a ? a.lines : [];
      const ok = same(lines, q.sorted);
      const i = lines.findIndex((l, x) => l !== q.sorted[x]);
      return { ok, why: ok ? "เรียงถูก" : `ลำดับที่ ${i + 1} ควรเป็น "${q.sorted[i].trim()}" แต่ใส่ "${(lines[i] ?? "").trim()}"` };
    }
    case "build-table": {
      const rows = "rows" in a ? a.rows : [];
      const ok = same(rows, q.rows);
      const i = rows.findIndex((row, x) => !same(row, q.rows[x]));
      return { ok, why: ok ? "ถูกทุกแถว" : `แถว insert ${q.keys[i]} ไม่ตรง ที่ถูกคือ node ${q.rows[i][0]} ตัว สูง ${q.rows[i][1]} (${q.notes[i]}) ตรวจว่า root เต็มถูก split ก่อนลงหรือไม่ ความสูงเพิ่มเฉพาะตอน root split` };
    }
    case "exam-final": {
      const arr = "array" in a ? a.array : [];
      if (same(arr, q.answer)) return { ok: true, why: `preorder ที่ถูกคือ ${q.answer.join(" ")}` };
      let hint: string;
      if (same(arr, q.before)) hint = `ที่ตอบคือต้นไม้ก่อน ${q.op} ยังไม่ได้ทำอะไร`;
      else if (q.mid.some((m) => same(m, arr))) hint = `ที่ตอบคือต้นไม้ระหว่างทาง (ยัง${q.op === "insert" ? "ไม่ครบทุกการ split" : "ไม่ครบทุก transfer/fusion และการลบ"}) ต้องทำต่อจนจบ`;
      else if (arr.length !== q.answer.length) hint = `จำนวน key ไม่ตรง (ต้องมี ${q.answer.length} ตัว)`;
      else { const i = arr.findIndex((v, x) => v !== q.answer[x]); hint = `ตัวที่ ${i + 1} ใน preorder ต่างจากเฉลย (คุณตอบ ${arr[i]} เฉลยคือ ${q.answer[i]})`; }
      return { ok: false, why: `${hint}. preorder ที่ถูกคือ ${q.answer.join(" ")}` };
    }
    case "exam-nh": {
      const v = "value" in a ? a.value : NaN;
      return { ok: v === q.answer, why: v === q.answer ? q.why : `ที่ถูกคือ ${q.answer}: ${q.why}` };
    }
  }
}

export function checkPart(q: DoIt, i: number, v: number): Result {
  const p = q.parts[i];
  return { ok: v === p.answer, why: p.whys[v] ?? "" };
}

export const SKILL_KINDS: Record<string, BKind[]> = {
  "btree-valid": ["is-valid"], "btree-split": ["split-key"], "btree-del": ["which-case"], "btree-result": ["spot-error"], "btree-code": ["order-lines"],
  "btree-do": ["do-it"], "btree-build": ["build-table"], "btree-exam": ["exam-final", "exam-count", "exam-order"], "btree-height": ["exam-nh"], "btree-concepts": ["is-valid"],
};
export const SKILL_LABEL: Record<string, string> = {
  "btree-valid": "ตรวจนิยาม B-tree", "btree-split": "key ที่ขึ้นตอน split", "btree-del": "เลือกกรณีของ delete", "btree-result": "ตรวจผล insert/delete", "btree-code": "ลำดับขั้นตอน",
  "btree-do": "ทำ insert/delete เอง", "btree-build": "สร้างต้นไม้ทีละ insert", "btree-exam": "โจทย์แนวข้อสอบ", "btree-height": "ความสูงและจำนวน key", "btree-concepts": "แนวคิด B-tree",
};
