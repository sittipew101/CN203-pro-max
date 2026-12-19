import { describe, expect, it } from "vitest";
import { buildMaxHeap, finalState, maxHeapify, removeMax } from "@/lib/algorithms/heap";
import { findHeapViolation } from "@/lib/algorithms/heapPlayer";
import { buildCounts, checkMove, check, makeQuestion, QUIZ_KINDS, type DoIt } from "@/lib/quiz/heapQuiz";

const seeds = Array.from({ length: 200 }, (_, k) => k + 1);

describe("makeQuestion", () => {
  it("seed เดียวกันได้คำถามเดิม และมี id/skill ทุกข้อ", () => {
    for (const kind of QUIZ_KINDS) {
      expect(makeQuestion(kind, 7)).toEqual(makeQuestion(kind, 7));
      const q = makeQuestion(kind, 7);
      expect(q.id).toBe(`${kind}:7`);
      expect(q.skill).toMatch(/^heap-/);
    }
  });

  it("ทุกโจทย์ที่สุ่มจาก maxHeapify ต้องผ่านเงื่อนไขของสไลด์ (subtree ใต้ i เป็น heap)", () => {
    for (const s of seeds) for (const kind of ["predict-next", "spot-error", "do-it"] as const) {
      const q = makeQuestion(kind, s);
      if (q.kind !== "predict-next" && q.kind !== "spot-error" && q.kind !== "do-it") continue;
      expect(findHeapViolation(q.a, q.i, q.a.length), `${kind}:${s}`).toBeNull();
      expect(q.a.length).toBeLessThanOrEqual(15);
    }
  });
});

describe("predict-next", () => {
  it("คำตอบถูกคือบรรทัดของ step ถัดไปในเอนจิน ตอบอย่างอื่นผิดพร้อมเหตุผล", () => {
    for (const s of seeds) {
      const q = makeQuestion("predict-next", s);
      if (q.kind !== "predict-next") throw new Error("kind");
      const steps = maxHeapify(q.a, q.i);
      expect(q.answer).toBe(steps[q.stepIndex + 1].line);
      expect(check(q, { line: q.answer }).ok).toBe(true);
      const wrong = q.options.find((l) => l !== q.answer)!;
      const r = check(q, { line: wrong });
      expect(r.ok).toBe(false);
      expect(r.why.length).toBeGreaterThan(0);
      expect(q.options).toContain(q.answer);
    }
  });
});

describe("spot-error", () => {
  it("ภาพที่ถูกตรงกับเอนจิน ภาพที่ผิดต้องต่างจากเอนจินจริง และตอบผิดบอก index แรกที่ต่าง", () => {
    let wrongSeen = 0, rightSeen = 0;
    for (const s of seeds) {
      const q = makeQuestion("spot-error", s);
      if (q.kind !== "spot-error") throw new Error("kind");
      const truth = finalState(maxHeapify(q.a, q.i)).a;
      expect(q.shownIsCorrect).toBe(JSON.stringify(q.shown) === JSON.stringify(truth));
      if (q.shownIsCorrect) rightSeen++;
      else wrongSeen++;
      expect(check(q, { correct: q.shownIsCorrect }).ok).toBe(true);
      const bad = check(q, { correct: !q.shownIsCorrect });
      expect(bad.ok).toBe(false);
      if (!q.shownIsCorrect) expect(bad.why).toContain(`index ${q.shown.findIndex((v, k) => v !== truth[k])}`);
    }
    expect(wrongSeen).toBeGreaterThan(20);
    expect(rightSeen).toBeGreaterThan(20);
  });
});

describe("do-it", () => {
  it("เล่นตาม swap ที่เอนจินทำ ครบแล้วได้ผลเท่าเอนจิน", () => {
    for (const s of seeds) {
      const q = makeQuestion("do-it", s);
      if (q.kind !== "do-it") throw new Error("kind");
      const a = [...q.a];
      q.expectedSwaps.forEach(([x, y], n) => {
        const r = checkMove(q, n, { swap: [x, y] });
        expect(r.ok, `${s} swap ${n}`).toBe(true);
        [a[x], a[y]] = [a[y], a[x]];
      });
      expect(checkMove(q, q.expectedSwaps.length, { stop: true }).ok).toBe(true);
      expect(a).toEqual(finalState(maxHeapify(q.a, q.i)).a);
    }
  });
  it("ลูกที่ไม่ใช่ตัวใหญ่สุด, หยุดเร็วเกิน, สลับเกิน: ผิดพร้อมเหตุผล", () => {
    const q = makeQuestion("do-it", 3);
    if (q.kind !== "do-it") throw new Error("kind");
    if (q.expectedSwaps.length === 0) throw new Error("seed 3 ต้องมี swap อย่างน้อย 1 ครั้ง");
    expect(checkMove(q, 0, { stop: true }).ok).toBe(false);
    const [x, y] = q.expectedSwaps[0];
    const other = [2 * x + 1, 2 * x + 2].find((c) => c !== y && c < q.a.length && q.a[c] !== q.a[y]);
    if (other !== undefined) expect(checkMove(q, 0, { swap: [x, other] }).ok).toBe(false);
    expect(checkMove(q, q.expectedSwaps.length, { swap: [x, y] }).ok).toBe(false);
    expect(checkMove(q, q.expectedSwaps.length, { swap: [x, y] }).why).toContain("largest == i");
  });
  it("ค่าเท่ากันไม่ถูกสลับ (ใช้ > เข้ม)", () => {
    const steps = maxHeapify([5, 5, 5], 0);
    expect(steps.some((st) => st.line === 13)).toBe(false);
  });
});

describe("exam-calc", () => {
  it("นับแบบเดียวกับเอนจินและ Midterm 2/2565 ข้อ 2 ได้ 14 เทียบ 12 call", () => {
    expect(buildCounts([6, 3, 5, 4, 18, 11, 12, 16, 10, 9])).toEqual({ comparisons: 14, calls: 12 });
    for (const s of seeds) {
      const q = makeQuestion("exam-calc", s);
      if (q.kind !== "exam-calc") throw new Error("kind");
      const steps = q.variant === "removemax-compare" ? removeMax(q.a) : buildMaxHeap(q.a);
      const last = steps.at(-1)!;
      const truth = { "build-compare": last.vars.comparisons, "build-calls": last.vars.calls, "removemax-compare": last.vars.comparisons, "build-result": finalState(steps).a }[q.variant];
      expect(q.answer).toEqual(truth);
      expect(check(q, q.variant === "build-result" ? { array: q.answer as number[] } : { value: q.answer as number }).ok).toBe(true);
      expect(check(q, q.variant === "build-result" ? { array: [...q.a] } : { value: (q.answer as number) + 1 }).ok).toBe(q.variant === "build-result" ? JSON.stringify(q.a) === JSON.stringify(q.answer) : false);
    }
  });
  it("โจทย์ removeMax ได้ heap ที่ถูกต้องเสมอ", () => {
    for (const s of seeds) {
      const q = makeQuestion("exam-calc", s);
      if (q.kind === "exam-calc" && q.variant === "removemax-compare") expect(findHeapViolation(q.a, -1, q.a.length)).toBeNull();
    }
  });
});

describe("SKILL_KINDS", () => {
  it("ทุกทักษะที่ makeQuestion ออกให้ มีแบบโจทย์สำหรับซ่อม และแบบนั้นออกทักษะเดิมจริง", async () => {
    const { SKILL_KINDS } = await import("@/lib/quiz/heapQuiz");
    for (const kind of QUIZ_KINDS) for (const s of seeds.slice(0, 40)) {
      const q = makeQuestion(kind, s);
      expect(SKILL_KINDS[q.skill], q.skill).toContain(kind);
    }
  });
});

describe("do-it: ลูกสองตัวเท่ากัน", () => {
  it("เลือกลูกขวาที่เท่ากับลูกซ้ายผิด และบอกว่าโค้ดใช้ > จึงคงฝั่งซ้าย", () => {
    const q: DoIt = { kind: "do-it", id: "t", skill: "heap-sift-down", a: [1, 9, 9], i: 0, expectedSwaps: [[0, 1]] };
    const wrong = checkMove(q, 0, { swap: [0, 2] });
    expect(wrong.ok).toBe(false);
    expect(wrong.why).toContain("เท่ากับ");
    expect(wrong.why).toContain("ลูกซ้าย");
    expect(maxHeapify([1, 9, 9], 0).filter((s) => s.line === 13).map((s) => s.vars.largest)).toEqual([1]);
  });
});
