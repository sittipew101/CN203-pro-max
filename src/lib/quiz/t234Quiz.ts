import type { Step } from "../algorithms/step";
import { build, code234, finalTree, insertBU, insertTD, is234, nodes, removeBU, removeTD, shape, height, type S234, type Spec, type T } from "../algorithms/tree234";
import { rng, shuffle } from "./rng";

// โจทย์ทุกข้อสร้างจากเอนจินใน tree234.ts ไม่มีเฉลยที่เขียนมือ
// โจทย์ delete เลือกเฉพาะกรณีที่ไม่ต้องเลือก sibling (สไลด์ไม่บอกว่าเมื่อซ้ายขวาให้ผลต่างกันต้องเลือกข้างไหน)

export const T234_KINDS = ["is-valid", "split-key", "which-op", "spot-error", "order-lines", "do-it", "build-table", "exam-final", "exam-count", "exam-nh"] as const;
export type T234Kind = (typeof T234_KINDS)[number];
type Mode = "BU" | "TD";
export type Fn = "insertBU" | "insertTD" | "removeBU" | "removeTD";

interface Base { id: string; skill: string }
export interface Shown { label: string; spec: Spec; mark?: number }
/** โจทย์เลือกตอบข้อเดียว: ใช้กับ is-valid, split-key, which-op, spot-error, exam-count */
export interface Choice extends Base { kind: "is-valid" | "split-key" | "which-op" | "spot-error" | "exam-count"; source?: string; prompt: string; trees: Shown[]; options: string[]; answer: number; whys: string[] }
export interface Part { prompt: string; options: string[]; answer: number; whys: string[] }
export interface DoIt extends Base { kind: "do-it"; prompt: string; trees: Shown[]; parts: Part[] }
export interface OrderLines extends Base { kind: "order-lines"; fn: Fn; shuffled: string[]; sorted: string[] }
export interface BuildTable extends Base { kind: "build-table"; keys: number[]; rows: [number, number][]; notes: string[] }
export interface ExamFinal extends Base { kind: "exam-final"; source: string; fn: Fn; spec: Spec; k: number; answer: number[]; naive: number[]; other: number[] | null }
export interface ExamNh extends Base { kind: "exam-nh"; source: string; prompt: string; answer: number; why: string }
export type Question = Choice | DoIt | OrderLines | BuildTable | ExamFinal | ExamNh;
export type Answer = { value: number } | { lines: string[] } | { array: number[] } | { rows: number[][] };
export interface Result { ok: boolean; why: string }

const same = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y);
export const FN_LABEL: Record<Fn, string> = { insertBU: "insert แบบ Bottom-Up", insertTD: "insert แบบ Top-Down", removeBU: "delete แบบ Bottom-Up", removeTD: "delete แบบ Top-Down" };
const RUN = { insertBU, insertTD, removeBU, removeTD };
/** preorder ของ node (key ของ node หนึ่งเรียงซ้ายไปขวา แล้วค่อยลูก ๆ) */
export const preorder = (t: T | null): number[] => (t ? [...t.keys, ...t.kids.flatMap(preorder)] : []);
const keysOf = (t: T | null): number[] => nodes(t).flatMap((n) => n.keys);
const count = (steps: Step<S234>[], w: string) => steps.filter((s) => s.explain.startsWith(w)).length;
const hasTie = (steps: Step<S234>[]) => steps.some((s) => s.vars.tie === 1);

function distinct(r: () => number, n: number, hi: number) {
  const s = new Set<number>();
  while (s.size < n) s.add(1 + Math.floor(r() * hi));
  return [...s];
}
function randomTree(r: () => number, n = 6 + Math.floor(r() * 8)): T {
  let t: T | null = null;
  for (const k of distinct(r, n, 45)) t = finalTree(insertBU(t, k));
  return t!;
}

/** โจทย์ insert/delete ที่ไม่ชน tie และ (ถ้าขอ) ต้องมี operation พิเศษ (split, transfer, fusion) */
function scenario(r: () => number, fn: Fn, must: boolean) {
  for (let tries = 0; tries < 800; tries++) {
    const t = randomTree(r);
    const ks = keysOf(t);
    const k = fn.startsWith("insert") ? 1 + Math.floor(r() * 45) : ks[Math.floor(r() * ks.length)];
    if (fn.startsWith("insert") && ks.includes(k)) continue;
    const steps = RUN[fn](t, k);
    if (hasTie(steps)) continue;
    if (must && !steps.some((s) => /^(split|transfer|fusion)/.test(s.explain))) continue;
    return { t, k, steps };
  }
  throw new Error("ไม่พบโจทย์");
}

export function whyInvalid(t: T | null): string | null {
  if (!t) return null;
  let leafDepth = -1;
  const go = (n: T, lo: number, hi: number, d: number): string | null => {
    if (n.keys.length > 3) return `node (${n.keys.join(" ")}) มี ${n.keys.length} key เกิน 3 (2-3-4 tree มีได้ไม่เกิน 4-node)`;
    if (n.keys.some((k, i) => k <= lo || k >= hi || (i && k <= n.keys[i - 1]))) return `key ใน node (${n.keys.join(" ")}) ไม่เรียงหรืออยู่นอกช่วงที่ subtree นี้ควรมี`;
    if (!n.kids.length) { if (leafDepth < 0) leafDepth = d; return leafDepth === d ? null : "ใบอยู่คนละชั้น ผิด depth property"; }
    if (n.kids.length !== n.keys.length + 1) return `node (${n.keys.join(" ")}) มี ${n.keys.length} key ต้องมี ${n.keys.length + 1} ลิงก์ แต่มี ${n.kids.length} (ผิด balance property)`;
    for (let i = 0; i < n.kids.length; i++) { const e = go(n.kids[i], i ? n.keys[i - 1] : lo, i < n.keys.length ? n.keys[i] : hi, d + 1); if (e) return e; }
    return null;
  };
  return go(t, -Infinity, Infinity, 0);
}

function corrupt(r: () => number, t: T): Spec {
  const c = build(shape(t) as Spec)!;
  const ns = nodes(c);
  const multi = ns.filter((n) => n.keys.length >= 2);
  if (r() < 0.5 && multi.length) { const n = multi[Math.floor(r() * multi.length)]; [n.keys[0], n.keys[1]] = [n.keys[1], n.keys[0]]; }
  else { const withKids = ns.filter((n) => n.kids.length); const n = withKids[Math.floor(r() * withKids.length)]; n.kids.pop(); }
  return shape(c) as Spec;
}

const fnOf = (op: "insert" | "remove", mode: Mode) => `${op}${mode}` as Fn;

export function makeQuestion(kind: T234Kind, seed: number): Question {
  const r = rng(seed);
  const id = `${kind}:${seed}`;
  switch (kind) {
    case "is-valid": {
      const t = randomTree(r);
      const bad = r() < 0.5;
      const spec = bad ? corrupt(r, t) : (shape(t) as Spec);
      const why = whyInvalid(build(spec));
      return { kind, id, skill: "t234-valid", prompt: "ต้นไม้นี้เป็น 2-3-4 tree ที่ถูกต้องไหม (นิยามหน้า 13: node ละ 1-3 key, key เรียงตาม search tree, internal node มีลิงก์ครบ, ใบอยู่ชั้นเดียวกัน)", trees: [{ label: "ต้นไม้", spec }], options: ["ถูกต้อง", "ไม่ถูก"], answer: why ? 1 : 0, whys: ["ถูก ทุก node มี 1-3 key เรียงถูก ลิงก์ครบ และใบอยู่ชั้นเดียวกัน", `ไม่ถูก ${why ?? ""}`] };
    }
    case "split-key": {
      const mode: Mode = r() < 0.5 ? "BU" : "TD";
      const n = mode === "BU" ? 4 : 3;
      const keys = distinct(r, n, 60).sort((a, b) => a - b);
      const up = mode === "BU" ? 2 : 1;
      const ord = ["ตัวที่ 1", "ตัวที่ 2", "ตัวที่ 3", "ตัวที่ 4"];
      return {
        kind, id, skill: "t234-split",
        prompt: mode === "BU" ? `node หนึ่งล้นเป็น 5-node (${keys.join(" ")}) ตอน split แบบ Bottom-Up key ตัวไหนขึ้นไปหาพ่อ` : `ระหว่างลงทางแบบ Top-Down เจอ 4-node (${keys.join(" ")}) ตอน split key ตัวไหนขึ้นไปหาพ่อ`,
        trees: [], options: keys.map(String), answer: up,
        whys: keys.map((k, i) => (i === up
          ? (mode === "BU" ? `ถูก: ${k} คือตัวที่ 3 (k3) ซึ่งขึ้นไปหาพ่อ k1 k2 อยู่ซ้าย k4 อยู่ขวา (สไลด์หน้า 19)` : `ถูก: ${k} คือตัวกลางซึ่งขึ้นไปหาพ่อ ที่เหลือสองตัวแยกเป็นสองลูก (หน้า 24)`)
          : `ไม่ใช่ ${k} คือ${ord[i]} ${mode === "BU" ? "ใน 5-node ตัวที่ขึ้นคือ k3 (ตัวที่ 3)" : "ใน 4-node ตัวที่ขึ้นคือตัวกลาง (ตัวที่ 2)"}`)),
      };
    }
    case "which-op": {
      const { steps } = (() => {
        for (let i = 0; i < 400; i++) { const s = scenario(r, "removeBU", true); if (s.steps.some((x) => x.vars.act)) return s; }
        throw new Error("ไม่พบโจทย์");
      })();
      const d = steps.find((x) => x.vars.act)!;
      const t = d.state.root!;
      const all = nodes(t);
      const [vid, , uid] = d.state.hi;
      const v = all.find((n) => n.id === vid)!;
      const u = all.find((n) => n.id === uid)!;
      const i = u.kids.indexOf(v);
      const L = u.kids[i - 1], R = u.kids[i + 1];
      const act = d.vars.act as string, side = d.vars.side as string;
      const opts = [["transfer", "l"], ["transfer", "r"], ["fusion", "l"], ["fusion", "r"]] as const;
      const label = ([a, s]: readonly [string, string]) => `${a} กับพี่น้องข้าง${s === "l" ? "ซ้าย" : "ขวา"}`;
      const ans = opts.findIndex(([a, s]) => a === act && s === side);
      const sib = (s: string) => (s === "l" ? L : R);
      const whys = opts.map(([a, s], x) => {
        if (x === ans) return `ถูก: ${a === "transfer" ? `พี่น้อง${s === "l" ? "ซ้าย" : "ขวา"} (${sib(s)!.keys.join(" ")}) มีมากกว่า 1 key จึงให้ key ได้` : `พี่น้องที่ติดกันมี key เดียวหมด จึงรวม node เข้ากับ key ของพ่อ`} (สไลด์หน้า 29-30)`;
        const w = sib(s);
        if (!w) return `ไม่ได้ node นี้ไม่มีพี่น้องข้าง${s === "l" ? "ซ้าย" : "ขวา"}`;
        if (a === "transfer" && w.keys.length < 2) return `ไม่ได้ พี่น้อง${s === "l" ? "ซ้าย" : "ขวา"} (${w.keys.join(" ")}) มี key เดียว ถ้าเอาไป node นั้นจะว่างเอง`;
        if (a === "fusion" && act === "transfer") return "ไม่ได้ ยังมีพี่น้องที่ให้ key ได้ ต้อง transfer ก่อน fusion ใช้เมื่อพี่น้องที่ติดกันมี key เดียวหมด";
        return `ไม่ใช่ข้างที่ถูก node ที่ขาดอยู่ติดกับพี่น้องข้าง${side === "l" ? "ซ้าย" : "ขวา"} (${(side === "l" ? L : R)!.keys.join(" ")}) ซึ่งเป็นตัวที่ใช้ได้`;
      });
      return { kind, id, skill: "t234-del", prompt: "ลบ key ออกจากใบแล้วใบว่าง (underflow) ตามรูป node ที่ขาดคือวงประ/ขอบแดง ต้องทำอะไรต่อ (ถ้า transfer ได้ทั้งสองข้างหรือ fusion ได้ทั้งสองข้าง โจทย์นี้ไม่ถาม)", trees: [{ label: "หลังลบ", spec: shape(t) as Spec }], options: opts.map(label), answer: ans, whys };
    }
    case "spot-error": {
      const op = r() < 0.5 ? "insert" : "remove";
      const mode: Mode = r() < 0.5 ? "BU" : "TD";
      const fn = fnOf(op, mode);
      const { t, k, steps } = scenario(r, fn, true);
      const good = shape(finalTree(steps)) as Spec;
      const otherFn = fnOf(op, mode === "BU" ? "TD" : "BU");
      const other = shape(finalTree(RUN[otherFn](t, k)));
      const naive = steps.find((s) => s.state.bad.length)?.state.root;
      const wrongs: { spec: Spec; why: string }[] = [];
      if (other && !same(other, good)) wrongs.push({ spec: other as Spec, why: `ผิด รูปนี้คือผลของ${FN_LABEL[otherFn]} ข้อนี้ให้ใช้${FN_LABEL[fn]} ซึ่งได้ต้นไม้ต่างกัน` });
      if (naive && !is234(naive) && !same(shape(naive), good)) wrongs.push({ spec: shape(naive) as Spec, why: `ผิด รูปนี้ยังไม่${op === "insert" ? " split ตอนล้น" : "แก้ node ที่ว่างด้วย transfer/fusion"} ทำให้ไม่ใช่ 2-3-4 tree: ${whyInvalid(naive) ?? ""}` });
      const bad = wrongs.length && r() < 0.6 ? wrongs[Math.floor(r() * wrongs.length)] : null;
      const shown = bad ? bad.spec : good;
      return { kind, id, skill: "t234-result", prompt: `${FN_LABEL[fn]} ${k} ลงต้นไม้ซ้าย ผลที่มีคนวาดมา (ขวา) ถูกต้องไหม`, trees: [{ label: "ก่อน", spec: shape(t) as Spec }, { label: "ผลที่วาดมา", spec: shown }], options: ["ถูกต้อง", "มีจุดผิด"], answer: bad ? 1 : 0, whys: bad ? [bad.why, bad.why] : ["ถูก ตรงกับขั้นตอนของสไลด์ทุกขั้น", "ไม่ใช่ รูปนี้ถูกแล้ว ตรวจใหม่ทีละ node ตามขั้นตอน"] };
    }
    case "order-lines": {
      const fn = (["insertBU", "insertTD", "removeBU", "removeTD"] as const)[Math.floor(r() * 4)];
      const sorted = code234[fn].slice(1).map(String);
      let sh = shuffle(r, sorted);
      if (same(sh, sorted)) sh = [...sorted].reverse();
      return { kind, id, skill: "t234-code", fn, shuffled: sh, sorted };
    }
    case "do-it": {
      const op = r() < 0.5 ? "insert" : "remove";
      const mode: Mode = r() < 0.5 ? "BU" : "TD";
      const fn = fnOf(op, mode);
      const { t, k, steps } = scenario(r, fn, true);
      const rootKeys = (x: T | null) => (x ? x.keys.join(" ") : "ว่าง");
      const final = finalTree(steps);
      const otherFn = fnOf(op, mode === "BU" ? "TD" : "BU");
      const cand = new Set<string>([rootKeys(final), rootKeys(finalTree(RUN[otherFn](t, k))), rootKeys(t)]);
      const extra = keysOf(t);
      while (cand.size < 4) cand.add(extra[Math.floor(r() * extra.length)] + (r() < 0.5 ? "" : ` ${extra[Math.floor(r() * extra.length)]}`));
      const rootOpts = shuffle(r, [...cand]);
      const cnt = (label: string, w: string, why: string): Part => {
        const a = count(steps, w);
        return { prompt: label, options: ["0 ครั้ง", "1 ครั้ง", "2 ครั้ง", "3 ครั้ง"], answer: Math.min(a, 3), whys: [0, 1, 2, 3].map((i) => (i === a ? `ถูก ${why}` : `ไม่ใช่ ${why} (ได้ ${a} ครั้ง)`)) };
      };
      const parts: Part[] = [];
      if (op === "insert") {
        parts.push(cnt("เกิด split กี่ครั้ง", "split", `นับ split ตลอดทาง ${mode === "TD" ? "(ทุก 4-node บนเส้นทางลง)" : "(ทุกครั้งที่ node ล้นเป็น 5-node)"}`));
        const si = steps.findIndex((s) => s.explain.startsWith("split"));
        if (si >= 0) {
          const before = steps[si - 1].state.bad[0] !== undefined ? nodes(steps[si - 1].state.root).find((n) => n.id === steps[si - 1].state.bad[0]) : undefined;
          const ks = before ? before.keys : [];
          const up = steps[si].vars.up as number;
          if (ks.length) parts.push({ prompt: "split ครั้งแรก key ไหนขึ้นไปหาพ่อ", options: ks.map(String), answer: ks.indexOf(up), whys: ks.map((x) => (x === up ? `ถูก ${mode === "BU" ? "k3 ของ 5-node" : "key กลางของ 4-node"}` : `ไม่ใช่ ${mode === "BU" ? "ตัวที่ขึ้นคือ k3 (ตัวที่ 3 ของ 5-node)" : "ตัวที่ขึ้นคือ key กลางของ 4-node"}`)) });
        }
      } else {
        parts.push(cnt("เกิด transfer กี่ครั้ง", "transfer", "นับ transfer ตลอดทาง"));
        parts.push(cnt("เกิด fusion กี่ครั้ง", "fusion", "นับ fusion ตลอดทาง"));
      }
      parts.push({ prompt: "หลังเสร็จ root มี key อะไร", options: rootOpts, answer: rootOpts.indexOf(rootKeys(final)), whys: rootOpts.map((o) => (o === rootKeys(final) ? `ถูก root คือ (${o})` : `ไม่ใช่ root หลังเสร็จคือ (${rootKeys(final)})`)) });
      return { kind, id, skill: "t234-do", prompt: `${FN_LABEL[fn]} ${k} ลงต้นไม้นี้ ตอบทีละคำถาม`, trees: [{ label: "ก่อน", spec: shape(t) as Spec, mark: k }], parts };
    }
    case "build-table": {
      const keys = distinct(r, 7, 30);
      let t: T | null = null;
      const rows: [number, number][] = [];
      const notes: string[] = [];
      for (const k of keys) {
        const steps = insertBU(t, k);
        t = finalTree(steps);
        rows.push([nodes(t).length, height(t)]);
        const sp = count(steps, "split");
        notes.push(sp ? `split ${sp} ครั้ง` : "ไม่ล้น");
      }
      return { kind, id, skill: "t234-build", keys, rows, notes };
    }
    case "exam-final": {
      const op = r() < 0.5 ? "insert" : "remove";
      const mode: Mode = r() < 0.5 ? "BU" : "TD";
      const fn = fnOf(op, mode);
      const { t, k, steps } = scenario(r, fn, true);
      const otherFn = fnOf(op, mode === "BU" ? "TD" : "BU");
      const o = preorder(finalTree(RUN[otherFn](t, k)));
      const ans = preorder(finalTree(steps));
      const naive = steps.find((s) => s.state.bad.length)?.state.root;
      return { kind, id, skill: "t234-exam", source: "แนวข้อสอบ Hw04 ข้อ 3-6", fn, spec: shape(t) as Spec, k, answer: ans, naive: naive ? preorder(naive) : [], other: same(o, ans) ? null : o };
    }
    case "exam-count": {
      const op = r() < 0.5 ? "insert" : "remove";
      const mode: Mode = r() < 0.5 ? "BU" : "TD";
      const fn = fnOf(op, mode);
      const { t, k, steps } = scenario(r, fn, true);
      const w = op === "insert" ? "split" : r() < 0.5 ? "fusion" : "transfer";
      const a = Math.min(count(steps, w), 4);
      return { kind, id, skill: "t234-exam", source: "แนวข้อสอบ: นับ operation", prompt: `${FN_LABEL[fn]} ${k} ลงต้นไม้นี้ เกิด ${w} กี่ครั้ง`, trees: [{ label: "ต้นไม้", spec: shape(t) as Spec }], options: ["0", "1", "2", "3", "4"], answer: a, whys: [0, 1, 2, 3, 4].map((i) => (i === a ? `ถูก นับ ${w} จากขั้นตอน${op === "insert" && mode === "TD" ? " (top-down split ทุก 4-node บนทางลง)" : ""}` : `ไม่ใช่ ที่ถูกคือ ${a} ครั้ง ลองไล่ทีละขั้นตามเส้นทางจาก root`)) };
    }
    case "exam-nh": {
      const v = Math.floor(r() * 4);
      if (v === 0) { const h = 1 + Math.floor(r() * 4); return { kind, id, skill: "t234-height", source: "แนว Hw04 ข้อ 2 (กลางภาค 2556)", prompt: `2-3-4 tree ที่สูง h = ${h} เก็บ key ได้มากที่สุดกี่ตัว`, answer: 4 ** (h + 1) - 1, why: `ทุก node เป็น 4-node (3 key): 4^(h+1) − 1 = 4^${h + 1} − 1` }; }
      if (v === 1) { const h = 1 + Math.floor(r() * 5); return { kind, id, skill: "t234-height", source: "แนวสไลด์หน้า 15", prompt: `2-3-4 tree ที่สูง h = ${h} มี key น้อยที่สุดกี่ตัว`, answer: 2 ** (h + 1) - 1, why: `ทุก node เป็น 2-node (1 key): 2^(h+1) − 1 = 2^${h + 1} − 1` }; }
      if (v === 2) { const m = 3 + Math.floor(r() * 4), h = 1 + Math.floor(r() * 3); return { kind, id, skill: "t234-height", source: "แนว Hw04 ข้อ 1 (กลางภาค 1/2557)", prompt: `multi-way search tree order ${m} สูง h = ${h} เก็บ key ได้มากที่สุด N(m, h) กี่ตัว`, answer: m ** (h + 1) - 1, why: `ทุก node มี m − 1 key และมี 1 + m + … + m^h node: N(m,h) = m^(h+1) − 1 = ${m}^${h + 1} − 1` }; }
      const n = [100, 1000, 5000, 20000, 100000, 1000000][Math.floor(r() * 6)] + Math.floor(r() * 50);
      let h = 0; while (2 ** (h + 2) - 1 <= n) h++;
      return { kind, id, skill: "t234-height", source: "แนว Hw05 ข้อ 2ก (ปลายภาค 2555)", prompt: `เก็บ ${n} key ใน 2-3-4 tree ความสูงมากที่สุดที่เป็นไปได้คือเท่าไร`, answer: h, why: `สูงสุดเมื่อทุก node เป็น 2-node: n ≥ 2^(h+1) − 1 จึง h ≤ log₂(n+1) − 1 = ${(Math.log2(n + 1) - 1).toFixed(2)} ตัดลงได้ ${h}` };
    }
  }
}

export function check(q: Question, a: Answer): Result {
  switch (q.kind) {
    case "is-valid": case "split-key": case "which-op": case "spot-error": case "exam-count": {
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
      return { ok, why: ok ? `ถูกทุกแถว` : `แถว insert ${q.keys[i]} ไม่ตรง ที่ถูกคือ node ${q.rows[i][0]} ตัว สูง ${q.rows[i][1]} (${q.notes[i]}) ตรวจว่า split ทำให้ root ใหม่หรือไม่ ความสูงเพิ่มเฉพาะเมื่อ root split` };
    }
    case "exam-final": {
      const arr = "array" in a ? a.array : [];
      if (same(arr, q.answer)) return { ok: true, why: `preorder ที่ถูกคือ ${q.answer.join(" ")}` };
      let hint: string;
      if (q.naive.length && same(arr, q.naive)) hint = q.fn.startsWith("insert") ? "ที่ตอบคือต้นไม้ก่อน split (มี node ล้น) ต้อง split ต่อ" : "ที่ตอบคือต้นไม้หลังลบ แต่ยังไม่ได้แก้ node ที่ว่างด้วย transfer/fusion";
      else if (q.other && same(arr, q.other)) hint = `ที่ตอบคือผลของ${FN_LABEL[q.fn.replace(/BU$|TD$/, (m) => (m === "BU" ? "TD" : "BU")) as Fn]} ข้อนี้ให้ใช้${FN_LABEL[q.fn]}`;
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

export const SKILL_KINDS: Record<string, T234Kind[]> = {
  "t234-valid": ["is-valid"], "t234-split": ["split-key"], "t234-del": ["which-op"], "t234-result": ["spot-error"], "t234-code": ["order-lines"],
  "t234-do": ["do-it"], "t234-build": ["build-table"], "t234-exam": ["exam-final", "exam-count"], "t234-height": ["exam-nh"], "t234-concepts": ["is-valid"],
};
export const SKILL_LABEL: Record<string, string> = {
  "t234-valid": "ตรวจนิยาม 2-3-4 tree", "t234-split": "ตัวที่ขึ้นตอน split", "t234-del": "เลือก transfer/fusion", "t234-result": "ตรวจผล insert/delete", "t234-code": "ลำดับขั้นตอน",
  "t234-do": "ทำ insert/delete เอง", "t234-build": "สร้างต้นไม้ทีละ insert", "t234-exam": "โจทย์แนวข้อสอบ", "t234-height": "ความสูงและจำนวน key", "t234-concepts": "แนวคิด 2-3-4 tree",
};
