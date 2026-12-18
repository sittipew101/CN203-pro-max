import { buildMaxHeap, finalState, maxHeapify, removeMax } from "../algorithms/heap";

// โจทย์ทุกข้อสร้างจากเอนจินใน heap.ts ไม่มีเฉลยที่เขียนมือ ผลตรวจจึงตรงกับตัวเล่นเสมอ

export const QUIZ_KINDS = ["predict-next", "spot-error", "do-it", "exam-calc"] as const;
export type QuizKind = (typeof QUIZ_KINDS)[number];

export interface PredictNext { kind: "predict-next"; id: string; skill: string; a: number[]; i: number; stepIndex: number; options: number[]; answer: number }
export interface SpotError { kind: "spot-error"; id: string; skill: string; a: number[]; i: number; shown: number[]; shownIsCorrect: boolean }
export interface DoIt { kind: "do-it"; id: string; skill: string; a: number[]; i: number; expectedSwaps: [number, number][] }
export type CalcVariant = "build-compare" | "build-calls" | "removemax-compare" | "build-result";
export interface ExamCalc { kind: "exam-calc"; id: string; skill: string; variant: CalcVariant; a: number[]; answer: number | number[] }
export type Question = PredictNext | SpotError | DoIt | ExamCalc;

export type Move = { swap: [number, number] } | { stop: true };
export type Answer = { line: number } | { correct: boolean } | { value: number } | { array: number[] } | { moves: Move[] };
export interface Result { ok: boolean; why: string }

function rng(seed: number) {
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
  const note = q.variant === "build-result" ? "" : " นับเฉพาะการเทียบ key ที่เกิดขึ้นจริง ถ้าไม่มีลูก (l ≥ n หรือ r ≥ n) ไม่นับ และนับการเรียก maxHeapify ทุกครั้งรวมตัวที่ลงถึง leaf";
  const ok = q.variant === "build-result" ? "array" in answer && JSON.stringify(answer.array) === JSON.stringify(q.answer) : "value" in answer && answer.value === q.answer;
  return { ok, why: `คำตอบคือ ${Array.isArray(q.answer) ? `[${q.answer.join(", ")}]` : q.answer}.${note}` };
}

/** ทักษะที่ควิซแต่ละแบบวัด ใช้ให้ปุ่มซ่อมจุดที่พลาดเลือกแบบโจทย์ */
export const SKILL_KINDS: Record<string, QuizKind[]> = {
  "heap-heapify-flow": ["predict-next"],
  "heap-sift-down": ["do-it", "spot-error"],
  "heap-compare-count": ["exam-calc"],
  "heap-build-result": ["exam-calc"],
  "heap-concepts": [], // ซ่อมด้วยแฟลชการ์ด
};
export const SKILL_LABEL: Record<string, string> = {
  "heap-heapify-flow": "ลำดับบรรทัดของ maxHeapify",
  "heap-sift-down": "การจม (sift down) ของ node",
  "heap-compare-count": "นับการเปรียบเทียบและการเรียก maxHeapify",
  "heap-build-result": "ผลของ buildMaxHeap",
  "heap-concepts": "ความหมายและสูตรของ heap",
};
