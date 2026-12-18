import { describe, expect, it } from "vitest";
import { buildMaxHeap, finalState, heapCode, insert, isMaxHeap, maxHeapify } from "@/lib/algorithms/heap";
import { check, lastInsertCandidates, makeQuestion, SKILL_KINDS, type BuildTable, type ExamLeaf, type MatchBigO, type MissingLine, type OrderLines, type ReverseInsert } from "@/lib/quiz/heapQuiz";

const seeds = Array.from({ length: 200 }, (_, k) => k + 1);
const q = <T,>(kind: string, s: number) => makeQuestion(kind as never, s) as unknown as T;

describe("match-bigo (เชื่อมเส้น)", () => {
  it("คำตอบตรงตารางสไลด์ 1.4, 1.5, 1.10 ถูกเมื่อเชื่อมครบ ผิดบอกตัวที่ผิด", () => {
    for (const s of seeds.slice(0, 50)) {
      const m = q<MatchBigO>("match-bigo", s);
      expect(m.left.length).toBe(4);
      expect(check(m, { pairs: m.answer }).ok).toBe(true);
      const bad = [...m.answer];
      bad[0] = (bad[0] + 1) % m.right.length;
      const r = check(m, { pairs: bad });
      expect(r.ok).toBe(false);
      expect(r.why).toContain(m.left[0]);
    }
    const all = q<MatchBigO>("match-bigo", 1);
    expect(all.right).toEqual(["O(1)", "O(log n)", "O(n)", "O(n log n)"]);
  });
  it("ค่าที่ใช้ตรงสไลด์: heap insert O(log n), sorted insert O(n), buildMaxHeap O(n), heapSort O(n log n)", () => {
    const table = new Map<string, string>();
    for (const s of seeds) {
      const m = q<MatchBigO>("match-bigo", s);
      m.left.forEach((l, k) => table.set(l, m.right[m.answer[k]]));
    }
    expect(table.get("insert ของ heap")).toBe("O(log n)");
    expect(table.get("insert ของ sorted array (กรณีแย่สุด)")).toBe("O(n)");
    expect(table.get("removeMax ของ sorted array")).toBe("O(1)");
    expect(table.get("buildMaxHeap")).toBe("O(n)");
    expect(table.get("heapSort")).toBe("O(n log n)");
  });
});

describe("order-lines / missing-line", () => {
  it("order-lines: เรียงตาม heapCode ถูก สลับสองบรรทัดผิดและบอกบรรทัดแรกที่ผิด", () => {
    for (const s of seeds.slice(0, 50)) {
      const o = q<OrderLines>("order-lines", s);
      const truth = heapCode[o.fn].slice(1);
      expect([...o.shuffled].sort()).toEqual([...truth].sort());
      expect(check(o, { lines: truth }).ok).toBe(true);
      const k = truth.findIndex((t, x) => x > 0 && t !== truth[0]);
      const wrong = [...truth];
      [wrong[0], wrong[k]] = [wrong[k], wrong[0]];
      const r = check(o, { lines: wrong });
      expect(r.ok).toBe(false);
      expect(r.why).toContain("บรรทัด 1");
    }
  });
  it("missing-line: ตัวเลือกไม่ซ้ำ มีคำตอบ บรรทัดที่หายไม่ใช่วงเล็บหรือ comment", () => {
    for (const s of seeds) {
      const m = q<MissingLine>("missing-line", s);
      expect(new Set(m.options).size).toBe(m.options.length);
      expect(m.options).toContain(heapCode[m.fn][m.line]);
      expect(heapCode[m.fn][m.line].trim()).not.toMatch(/^(\{|\}|\/\/|else)/);
      expect(check(m, { text: heapCode[m.fn][m.line] }).ok).toBe(true);
      expect(check(m, { text: m.options.find((o) => o !== heapCode[m.fn][m.line])! }).ok).toBe(false);
    }
  });
});

describe("build-table (เติมตาราง แบบ Hw02 ข้อ 1)", () => {
  it("แถวคือ A หลัง maxHeapify(A, i) ทีละรอบ i = floor(n/2)-1 ลงถึง 0 แถวสุดท้ายเป็น max-heap", () => {
    for (const s of seeds.slice(0, 50)) {
      const t = q<BuildTable>("build-table", s);
      expect(t.rows.map((r) => r.i)).toEqual(Array.from({ length: Math.floor(t.a.length / 2) }, (_, k) => Math.floor(t.a.length / 2) - 1 - k));
      expect(t.rows.at(-1)!.after).toEqual(finalState(buildMaxHeap(t.a)).a);
      let cur = t.a;
      for (const r of t.rows) { cur = finalState(maxHeapify(cur, r.i)).a; expect(r.after).toEqual(cur); }
      expect(check(t, { rows: t.rows.map((r) => r.after) }).ok).toBe(true);
      const wrong = t.rows.map((r) => r.after);
      wrong[0] = [...t.a];
      if (JSON.stringify(t.a) !== JSON.stringify(t.rows[0].after)) expect(check(t, { rows: wrong }).why).toContain(`maxHeapify(A, ${t.rows[0].i})`);
    }
  });
});

describe("reverse-insert (ถามย้อน แบบ Hw01 ข้อ 6)", () => {
  it("Hw01 ข้อ 6: ได้ 11, 13, 18", () => {
    expect(lastInsertCandidates([20, 18, 19, 10, 13, 15, 1, 5, 9, 8, 11]).possible).toEqual([11, 13, 18]);
  });
  it("ทุกคำตอบ insert กลับแล้วได้ heap เดิม และ heap ก่อนหน้าเป็น max-heap", () => {
    for (const s of seeds) {
      const r = q<ReverseInsert>("reverse-insert", s);
      expect(isMaxHeap(r.heap)).toBe(true);
      expect(r.answer.length).toBeGreaterThan(0);
      expect(r.answer).toContain(r.heap.at(-1));
      for (const x of r.answer) expect(lastInsertCandidates(r.heap).before.get(x)).toBeDefined();
      for (const x of r.answer) expect(finalState(insert(lastInsertCandidates(r.heap).before.get(x)!, x)).a).toEqual(r.heap);
      expect(check(r, { set: r.answer }).ok).toBe(true);
      expect(check(r, { set: [r.heap[0] === r.answer[0] ? r.heap[1] : r.heap[0]] }).ok).toBe(false);
    }
  });
});

describe("exam-leaf (แนวกลางภาค 2/2565 ข้อ 1)", () => {
  it("n = 2427: ค่าน้อยสุดอยู่ index 1213-2426 เทียบ 1213 ครั้ง", () => {
    for (const s of seeds) {
      const e = q<ExamLeaf>("exam-leaf", s);
      const lo = Math.floor(e.n / 2);
      if (e.variant === "range") expect(e.answer).toEqual([lo, e.n - 1]);
      else expect(e.answer).toEqual([e.n - lo - 1]);
      expect(check(e, { values: e.answer }).ok).toBe(true);
      expect(check(e, { values: e.answer.map((v) => v + 1) }).ok).toBe(false);
    }
    expect(check({ kind: "exam-leaf", id: "x", skill: "heap-leaf", n: 2427, variant: "range", answer: [1213, 2426] }, { values: [1213, 2426] }).ok).toBe(true);
  });
});

describe("SKILL_KINDS", () => {
  it("ทุกทักษะใหม่ชี้ไปยังแบบโจทย์ที่มีอยู่", () => {
    for (const s of ["heap-big-o", "heap-code", "heap-insert-reverse", "heap-leaf"]) expect(SKILL_KINDS[s]?.length).toBeGreaterThan(0);
  });
});
