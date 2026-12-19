import { makeQuestion, SKILL_KINDS, type QuizKind } from "./heapQuiz";
import { makeFill, planSession, type StageSpec } from "./session";

// ควิซแบบด่านของบท Heap: ชนิดโจทย์และการ์ดของแต่ละหัวข้อ
// ระหว่างบทสุ่มจากทุกหัวข้อที่เรียนมาถึงหัวข้อนั้น (หัวข้อปัจจุบันออกบ่อยกว่า) ท้ายบทสุ่มจากทั้งบท

const SECTIONS: [id: string, kinds: string[], cards: string[]][] = [
  ["1.1", ["cards"], ["c-def", "c-root", "c-weak"]],
  ["1.2", ["cards", "exam-leaf"], ["c-index", "c-leaf"]],
  ["1.3", ["fill", "predict-next", "spot-error", "do-it", "reverse-insert", "missing-line", "order-lines", "cards"], ["c-pre"]],
  ["1.4", ["match-bigo", "cards"], ["c-cost"]],
  ["1.5", ["build-table", "exam-calc", "cards"], ["c-sort"]],
  ["1.6", ["cards"], ["c-pq"]],
  ["1.7", [], []],
  ["1.8", [], []],
  ["1.9", [], []],
  ["1.10", ["match-bigo"], []],
];

// ทักษะที่พลาด -> ชนิดด่านที่ใช้ซ่อม (ต่อจาก SKILL_KINDS ของควิซเดิม)
const REPAIR: Record<string, string[]> = { ...SKILL_KINDS, "heap-concepts": ["cards"], "heap-code": [...SKILL_KINDS["heap-code"], "fill"] };

const pool = (upto: number) => {
  const kinds = new Set<string>();
  const cards: string[] = [];
  for (const [, k, c] of SECTIONS.slice(0, upto + 1)) { k.forEach((x) => kinds.add(x)); cards.push(...c); }
  return { kinds: [...kinds], cards };
};

/** ชนิดด่านและการ์ดของขอบเขตนี้ คืน null ถ้าเนื้อหายังไม่พอทำ 3 ด่าน (ต้องมีโจทย์อย่างน้อย 1 ชนิดนอกจากการ์ด) */
export function heapPool(scope: string) {
  if (scope === "final") return pool(SECTIONS.length - 1);
  const at = SECTIONS.findIndex(([id]) => id === scope);
  if (at < 0) return null;
  const p = pool(at);
  return p.kinds.some((k) => k !== "cards") ? p : null;
}

export const HEAP_CHECK_SECTIONS = SECTIONS.map(([id]) => id).filter((id) => heapPool(id) !== null);

/** id ตามเนื้อโจทย์ seed ต่างกันแต่โจทย์เหมือนกันนับเป็นข้อเดียวกัน */
export function heapIdOf(kind: string, seed: number): string {
  if (kind === "fill") return makeFill(seed).id;
  const q = makeQuestion(kind as QuizKind, seed);
  return `${kind}:${JSON.stringify({ ...q, id: "" })}`;
}

export function heapPlan(scope: string, seed: number, weak: string[]): StageSpec[] {
  const p = heapPool(scope)!;
  const here = SECTIONS.find(([id]) => id === scope)?.[1] ?? [];
  const weights: Record<string, number> = {};
  for (const k of p.kinds) weights[k] = (here.includes(k) ? 2 : 1) * (weak.some((s) => REPAIR[s]?.includes(k)) ? 3 : 1);
  return planSession({ seed, length: scope === "final" ? 5 : 3, kinds: p.kinds, weights, idOf: heapIdOf, cardPool: p.cards });
}
