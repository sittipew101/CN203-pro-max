import { buildMaxHeap, finalState, heapCode, insert, isMaxHeap, maxHeapify, removeMax, type HeapFn } from "../algorithms/heap";

// โจทย์ทุกข้อสร้างจากเอนจินใน heap.ts ไม่มีเฉลยที่เขียนมือ ผลตรวจจึงตรงกับตัวเล่นเสมอ

export const QUIZ_KINDS = ["predict-next", "spot-error", "do-it", "exam-calc", "match-bigo", "order-lines", "missing-line", "build-table", "reverse-insert", "exam-leaf"] as const;
export type QuizKind = (typeof QUIZ_KINDS)[number];

export interface PredictNext { kind: "predict-next"; id: string; skill: string; a: number[]; i: number; stepIndex: number; options: number[]; answer: number }
export interface SpotError { kind: "spot-error"; id: string; skill: string; a: number[]; i: number; shown: number[]; shownIsCorrect: boolean }
export interface DoIt { kind: "do-it"; id: string; skill: string; a: number[]; i: number; expectedSwaps: [number, number][] }
export type CalcVariant = "build-compare" | "build-calls" | "removemax-compare" | "build-result";
export interface ExamCalc { kind: "exam-calc"; id: string; skill: string; variant: CalcVariant; a: number[]; answer: number | number[] }
export interface MatchBigO { kind: "match-bigo"; id: string; skill: string; left: string[]; right: string[]; answer: number[] }
export interface OrderLines { kind: "order-lines"; id: string; skill: string; fn: HeapFn; shuffled: string[] }
export interface MissingLine { kind: "missing-line"; id: string; skill: string; fn: HeapFn; line: number; options: string[] }
export interface BuildTable { kind: "build-table"; id: string; skill: string; a: number[]; rows: { i: number; after: number[] }[] }
export interface ReverseInsert { kind: "reverse-insert"; id: string; skill: string; heap: number[]; answer: number[] }
export interface ExamLeaf { kind: "exam-leaf"; id: string; skill: string; n: number; variant: "range" | "compare"; answer: number[] }
export type Question = PredictNext | SpotError | DoIt | ExamCalc | MatchBigO | OrderLines | MissingLine | BuildTable | ReverseInsert | ExamLeaf;

export type Move = { swap: [number, number] } | { stop: true };
export type Answer =
  | { line: number } | { correct: boolean } | { value: number } | { array: number[] } | { moves: Move[] }
  | { pairs: number[] } | { lines: string[] } | { text: string } | { rows: number[][] } | { set: number[] } | { values: number[] };
export interface Result { ok: boolean; why: string }

export function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0; // mulberry32
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const values = (r: () => number, n: number) => Array.from({ length: n }, () => 1 + Math.floor(r() * 30));

/** heap ที่ node i ถูกทำให้เล็กลง subtree ใต้ i ยังเป็น heap จึงตรงเงื่อนไขของ maxHeapify ในสไลด์ */
function scenario(r: () => number) {
  const n = 5 + Math.floor(r() * 6);
  const a = finalState(buildMaxHeap(values(r, n))).a;
  const i = Math.floor(r() * Math.floor(n / 2));
  a[i] = Math.floor(r() * 3);
  return { a, i };
}

const swapsOf = (a: number[], i: number): [number, number][] =>
  maxHeapify(a, i).filter((s) => s.line === 13).map((s) => [s.vars.i as number, s.vars.largest as number]);

export const shuffle = <T,>(r: () => number, xs: T[]) => {
  const a = [...xs];
  for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; }
  return a;
};
const same = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y);
const list = (a: number[]) => `[${a.join(", ")}]`;

// big-O จากสไลด์หน้า 18, 20, 28, 30, 51, 52
export const BIG_O = ["O(1)", "O(log n)", "O(n)", "O(n log n)"];
const BIG_O_ROWS: [string, number, string][] = [
  ["insert ของ heap", 1, "item ใหม่ดันขึ้นได้ไม่เกินความสูงต้นไม้ O(log n)"],
  ["removeMax ของ heap", 1, "item ที่ย้ายมา root จมลงได้ไม่เกินความสูงต้นไม้ O(log n)"],
  ["max ของ heap", 0, "ตัวมากสุดอยู่ที่ index 0 คืนได้ทันที O(1)"],
  ["insert ของ sorted array (กรณีแย่สุด)", 2, "item ใหม่ priority ต่ำสุด ต้องเลื่อนทุกตัว O(n)"],
  ["removeMax ของ sorted array", 0, "ตัวมากสุดอยู่ท้าย array คืน item[--nItems] ได้เลย O(1)"],
  ["buildMaxHeap", 2, "รวมงานทุกชั้นได้ไม่เกิน 2n (สไลด์หน้า 28) จึงเป็น O(n)"],
  ["heapSort", 3, "buildMaxHeap O(n) บวก maxHeapify n−1 ครั้ง ครั้งละ O(log n) ได้ O(n log n)"],
  ["heapsort แบบ insert ทีละตัวแล้ว removeMax", 3, "insert n ครั้งกับ removeMax n ครั้ง ครั้งละ O(log n) ได้ O(n log n)"],
  ["size หรือ isEmpty", 0, "คืนค่าจากตัวนับ nItems O(1)"],
];

/** Hw01 ข้อ 6: ค่าไหนเป็นตัวที่ insert เข้ามาล่าสุดได้ ถอย insert กลับโดยเลื่อนค่าบนทางจาก node สุดท้ายขึ้นไป root */
export function lastInsertCandidates(H: number[]) {
  const path = [H.length - 1];
  while (path.at(-1)! > 0) path.push((path.at(-1)! - 1) >> 1);
  const before = new Map<number, number[]>();
  path.forEach((at, k) => {
    const prev = [...H];
    for (let j = k; j > 0; j--) prev[path[j]] = H[path[j - 1]];
    prev.pop();
    if (isMaxHeap(prev) && same(finalState(insert(prev, H[at])).a, H)) before.set(H[at], prev);
  });
  return { path, possible: [...before.keys()].sort((p, q) => p - q), before };
}

const codeLine = (t: string) => t.trim();
const meaningful = (t: string) => !/^(\{|\}|\/\/|else)/.test(t.trim());

export function buildCounts(a: number[]) {
  const last = buildMaxHeap(a).at(-1)!;
  return { comparisons: last.vars.comparisons as number, calls: last.vars.calls as number };
}

export function makeQuestion(kind: QuizKind, seed: number): Question {
  const r = rng(seed + QUIZ_KINDS.indexOf(kind) * 100003);
  const id = `${kind}:${seed}`;
  if (kind === "predict-next") {
    const { a, i } = scenario(r);
    const steps = maxHeapify(a, i);
    const stepIndex = Math.floor(r() * (steps.length - 1));
    const options = [...new Set(steps.map((s) => s.line))].sort((p, q) => p - q);
    return { kind, id, skill: "heap-heapify-flow", a, i, stepIndex, options, answer: steps[stepIndex + 1].line };
  }
  if (kind === "spot-error") {
    const { a, i } = scenario(r);
    const truth = finalState(maxHeapify(a, i)).a;
    const shown = [...truth];
    if (r() < 0.5) {
      const pairs = truth.flatMap((v, x) => truth.flatMap((w, y) => (y > x && w !== v ? [[x, y] as const] : [])));
      if (pairs.length) {
        const [x, y] = pairs[Math.floor(r() * pairs.length)];
        [shown[x], shown[y]] = [shown[y], shown[x]];
      }
    }
    return { kind, id, skill: "heap-sift-down", a, i, shown, shownIsCorrect: shown.every((v, k) => v === truth[k]) };
  }
  if (kind === "do-it") {
    let s = scenario(r);
    for (let tries = 0; swapsOf(s.a, s.i).length === 0 && tries < 50; tries++) s = scenario(r);
    return { kind, id, skill: "heap-sift-down", a: s.a, i: s.i, expectedSwaps: swapsOf(s.a, s.i) };
  }
  if (kind === "match-bigo") {
    const rows = shuffle(r, BIG_O_ROWS).slice(0, 4);
    return { kind, id, skill: "heap-big-o", left: rows.map((x) => x[0]), right: BIG_O, answer: rows.map((x) => x[1]) };
  }
  if (kind === "order-lines") {
    const fn = (["insert", "removeMax", "heapSort"] as const)[Math.floor(r() * 3)];
    const truth = heapCode[fn].slice(1);
    let shuffled = shuffle(r, truth);
    while (same(shuffled, truth)) shuffled = shuffle(r, truth);
    return { kind, id, skill: "heap-code", fn, shuffled };
  }
  if (kind === "missing-line") {
    const fns = Object.keys(heapCode) as HeapFn[];
    const fn = fns[Math.floor(r() * fns.length)];
    const cands = heapCode[fn].map((t, n) => n).filter((n) => n > 0 && meaningful(heapCode[fn][n]));
    const line = cands[Math.floor(r() * cands.length)];
    const right = heapCode[fn][line];
    const pool = [...new Map(fns.flatMap((f) => heapCode[f].slice(1)).filter((t) => meaningful(t) && codeLine(t) !== codeLine(right)).map((t) => [codeLine(t), t])).values()];
    return { kind, id, skill: "heap-code", fn, line, options: shuffle(r, [right, ...shuffle(r, pool).slice(0, 3)]) };
  }
  if (kind === "build-table") {
    const a = values(r, 6 + Math.floor(r() * 3));
    const rows: { i: number; after: number[] }[] = [];
    let cur = a;
    for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--) { cur = finalState(maxHeapify(cur, i)).a; rows.push({ i, after: cur }); }
    return { kind, id, skill: "heap-build-result", a, rows };
  }
  if (kind === "reverse-insert") {
    const n = 7 + Math.floor(r() * 5);
    const heap = finalState(buildMaxHeap(shuffle(r, Array.from({ length: 40 }, (_, k) => k + 1)).slice(0, n))).a;
    return { kind, id, skill: "heap-insert-reverse", heap, answer: lastInsertCandidates(heap).possible };
  }
  if (kind === "exam-leaf") {
    const n = 100 + Math.floor(r() * 4900);
    const lo = Math.floor(n / 2);
    const variant = r() < 0.5 ? "range" : "compare";
    return { kind, id, skill: "heap-leaf", n, variant, answer: variant === "range" ? [lo, n - 1] : [n - lo - 1] };
  }
  const variant = (["build-compare", "build-calls", "removemax-compare", "build-result"] as const)[Math.floor(r() * 4)];
  const raw = values(r, 6 + Math.floor(r() * 5));
  if (variant === "removemax-compare") {
    const a = finalState(buildMaxHeap(raw)).a;
    return { kind, id, skill: "heap-compare-count", variant, a, answer: removeMax(a).at(-1)!.vars.comparisons as number };
  }
  const c = buildCounts(raw);
  const answer = variant === "build-compare" ? c.comparisons : variant === "build-calls" ? c.calls : finalState(buildMaxHeap(raw)).a;
  return { kind, id, skill: variant === "build-result" ? "heap-build-result" : "heap-compare-count", variant, a: raw, answer };
}

/** ตรวจ move เดียวของโจทย์ลงมือทำ done = จำนวน swap ที่ทำถูกไปแล้ว */
export function checkMove(q: DoIt, done: number, move: Move): Result {
  const cur = [...q.a];
  q.expectedSwaps.slice(0, done).forEach(([x, y]) => ([cur[x], cur[y]] = [cur[y], cur[x]]));
  const want = q.expectedSwaps[done];
  if (!want) {
    const i = done === 0 ? q.i : q.expectedSwaps[done - 1][1];
    if ("stop" in move) return { ok: true, why: `largest == i (${i}) ${cur[i]} ไม่เล็กกว่าลูก จึงหยุด` };
    return { ok: false, why: `ตอนนี้ largest == i (${i}) ค่า ${cur[i]} ไม่เล็กกว่าลูกแล้ว ไม่ต้องสลับอีก` };
  }
  const [i, largest] = want;
  const l = 2 * i + 1;
  const kids = [l, l + 1].filter((c) => c < cur.length).map((c) => `index ${c} (${cur[c]})`).join(" กับ ");
  const reason = `ที่ index ${i} ค่า ${cur[i]} ลูกคือ ${kids} ตัวที่ใหญ่สุดคือ index ${largest} (${cur[largest]}) ต้องสลับ i กับตัวนี้`;
  if ("stop" in move) return { ok: false, why: `ยังหยุดไม่ได้ ${reason}` };
  const [x, y] = move.swap;
  if ((x === i && y === largest) || (x === largest && y === i)) return { ok: true, why: reason };
  const other = x === i ? y : y === i ? x : -1;
  if (other >= 0 && (other === l || other === l + 1) && cur[other] === cur[largest] && cur[other] > cur[i])
    return { ok: false, why: `index ${other} (${cur[other]}) เท่ากับ index ${largest} (${cur[largest]}) แต่โค้ดในสไลด์ใช้ > ไม่ใช่ ≥ ถ้าเท่ากันจะคงตัวที่เจอก่อน (ลูกซ้าย) ไว้ ${reason}` };
  return { ok: false, why: `สลับคู่นี้ไม่ถูก ${reason}` };
}

export function check(q: Question, answer: Answer): Result {
  if (q.kind === "predict-next") {
    const next = maxHeapify(q.a, q.i)[q.stepIndex + 1];
    const ok = "line" in answer && answer.line === q.answer;
    return { ok, why: `ต่อไปคือบรรทัด ${q.answer}: ${next.explain}` };
  }
  if (q.kind === "spot-error") {
    const truth = finalState(maxHeapify(q.a, q.i)).a;
    const ok = "correct" in answer && answer.correct === q.shownIsCorrect;
    const d = q.shown.findIndex((v, k) => v !== truth[k]);
    return { ok, why: q.shownIsCorrect ? "ภาพนี้ตรงกับผลของ maxHeapify ทุก index" : `ภาพนี้ผิดที่ index ${d} ควรเป็น ${truth[d]} แต่ภาพเป็น ${q.shown[d]}` };
  }
  if (q.kind === "do-it") {
    if (!("moves" in answer)) return { ok: false, why: "ต้องส่งลำดับการสลับ" };
    for (let n = 0; n < answer.moves.length; n++) {
      const r = checkMove(q, n, answer.moves[n]);
      if (!r.ok) return r;
    }
    const done = answer.moves.length;
    const last = answer.moves.at(-1);
    return done > q.expectedSwaps.length || (last && "stop" in last) ? { ok: true, why: "ทำครบทุก step" } : { ok: false, why: "ยังไม่ครบ ยังไม่ได้หยุดที่ largest == i" };
  }
  if (q.kind === "match-bigo") {
    const pairs = "pairs" in answer ? answer.pairs : [];
    const wrong = q.left.map((_, k) => k).filter((k) => pairs[k] !== q.answer[k]);
    if (wrong.length === 0) return { ok: true, why: "เชื่อมถูกทุกเส้น" };
    return { ok: false, why: wrong.map((k) => `${q.left[k]} คือ ${q.right[q.answer[k]]}: ${BIG_O_ROWS.find((x) => x[0] === q.left[k])![2]}`).join(" / ") };
  }
  if (q.kind === "order-lines") {
    const truth = heapCode[q.fn].slice(1);
    const got = "lines" in answer ? answer.lines : [];
    const k = truth.findIndex((t, x) => t !== got[x]);
    if (k < 0) return { ok: true, why: `เรียงตรงกับ ${q.fn} ในสไลด์` };
    return { ok: false, why: `บรรทัด ${k + 1} ต้องเป็น "${codeLine(truth[k])}"` };
  }
  if (q.kind === "missing-line") {
    const right = heapCode[q.fn][q.line];
    const ok = "text" in answer && codeLine(answer.text) === codeLine(right);
    return { ok, why: `บรรทัด ${q.line} ของ ${q.fn} คือ "${codeLine(right)}"` };
  }
  if (q.kind === "build-table") {
    const got = "rows" in answer ? answer.rows : [];
    const k = q.rows.findIndex((row, x) => !same(row.after, got[x]));
    if (k < 0) return { ok: true, why: "ถูกทุกแถว แถวสุดท้ายคือ max-heap" };
    return { ok: false, why: `หลัง maxHeapify(A, ${q.rows[k].i}) A ควรเป็น ${list(q.rows[k].after)}${k > 0 ? " (เริ่มจากแถวก่อนหน้า)" : ""}` };
  }
  if (q.kind === "reverse-insert") {
    const got = "set" in answer ? [...new Set(answer.set)].sort((p, x) => p - x) : [];
    const { path } = lastInsertCandidates(q.heap);
    const onPath = path.map((i) => q.heap[i]);
    const no = onPath.filter((v) => !q.answer.includes(v));
    return {
      ok: same(got, q.answer),
      why: `x ต้องอยู่บนทางจาก node สุดท้ายขึ้นไป root (index ${path.join(", ")} ค่า ${onPath.join(", ")}) เพราะ insert ขยับค่าเฉพาะบนทางนี้ คำตอบคือ ${q.answer.join(", ")}${no.length ? ` ส่วน ${no.join(", ")} ถ้าถอยกลับแล้ว heap ก่อน insert จะไม่เป็น max-heap` : ""}`,
    };
  }
  if (q.kind === "exam-leaf") {
    const got = "values" in answer ? answer.values : [];
    const lo = Math.floor(q.n / 2);
    const why = q.variant === "range"
      ? `ค่าน้อยสุดต้องไม่มีลูก (ถ้ามี ลูกต้องน้อยกว่าอีก) จึงเป็น leaf ได้ทุกตัว คือ index ⌊${q.n}/2⌋ = ${lo} ถึง ${q.n - 1}`
      : `ค่าน้อยสุดอยู่ใน leaf ${q.n - lo} ตัว (index ${lo} ถึง ${q.n - 1}) หาค่าน้อยสุดของ k ตัวต้องเทียบ k − 1 = ${q.n - lo - 1} ครั้ง`;
    return { ok: same(got, q.answer), why };
  }
  const note = q.variant === "build-result" ? "" : " นับเฉพาะการเทียบ key ที่เกิดขึ้นจริง ถ้าไม่มีลูก (l ≥ n หรือ r ≥ n) ไม่นับ และนับการเรียก maxHeapify ทุกครั้งรวมตัวที่ลงถึง leaf";
  const ok = q.variant === "build-result" ? "array" in answer && JSON.stringify(answer.array) === JSON.stringify(q.answer) : "value" in answer && answer.value === q.answer;
  return { ok, why: `คำตอบคือ ${Array.isArray(q.answer) ? `[${q.answer.join(", ")}]` : q.answer}.${note}` };
}

/** ทักษะที่ควิซแต่ละแบบวัด ใช้ให้ปุ่มซ่อมจุดที่พลาดเลือกแบบโจทย์ */
export const SKILL_KINDS: Record<string, QuizKind[]> = {
  "heap-heapify-flow": ["predict-next"],
  "heap-sift-down": ["do-it", "spot-error"],
  "heap-compare-count": ["exam-calc"],
  "heap-build-result": ["exam-calc", "build-table"],
  "heap-concepts": [], // ซ่อมด้วยแฟลชการ์ด
  "heap-big-o": ["match-bigo"],
  "heap-code": ["order-lines", "missing-line"],
  "heap-insert-reverse": ["reverse-insert"],
  "heap-leaf": ["exam-leaf"],
};
export const SKILL_LABEL: Record<string, string> = {
  "heap-heapify-flow": "ลำดับบรรทัดของ maxHeapify",
  "heap-sift-down": "การจม (sift down) ของ node",
  "heap-compare-count": "นับการเปรียบเทียบและการเรียก maxHeapify",
  "heap-build-result": "ผลของ buildMaxHeap",
  "heap-concepts": "ความหมายและสูตรของ heap",
  "heap-big-o": "big-O ของแต่ละ operation",
  "heap-code": "ลำดับบรรทัดในโค้ดสไลด์",
  "heap-insert-reverse": "ถามย้อนจากผลของ insert",
  "heap-leaf": "ตำแหน่ง leaf และค่าน้อยสุดใน max-heap",
};
