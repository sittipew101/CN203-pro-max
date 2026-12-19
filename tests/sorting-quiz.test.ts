import { describe, expect, it } from "vitest";
import { SORT_KINDS, check, checkPart, makeQuestion, SKILL_KINDS, SKILL_LABEL, type Question } from "@/lib/quiz/sortQuiz";
import { decisionBound, mergeBounds, partitionRun, quickSort } from "@/lib/algorithms/sorting";

const seeds = Array.from({ length: 200 }, (_, i) => i + 1);
const num = (s: string) => Number(s.replace(/\D.*$/, ""));

describe("makeQuestion (sorting)", () => {
  it("deterministic ต่อ seed, id = kind:seed, skill มีป้าย", () => {
    for (const kind of SORT_KINDS) for (const seed of [1, 7, 99]) {
      const a = makeQuestion(kind, seed);
      expect(JSON.stringify(makeQuestion(kind, seed))).toBe(JSON.stringify(a));
      expect(a.id).toBe(`${kind}:${seed}`);
      expect(SKILL_LABEL[a.skill], `${kind} ${a.skill}`).toBeTruthy();
      expect(a.skill.startsWith("sort-")).toBe(true);
    }
    for (const kinds of Object.values(SKILL_KINDS)) for (const k of kinds) expect(SORT_KINDS).toContain(k);
  });
  it("200 seed ต่อแบบ: ตัวเลือกไม่ซ้ำ เลือกถูกแล้ว check ผ่าน ข้อผิดมีเหตุผล และ why ขึ้นต้นตรงกับผล", () => {
    for (const kind of SORT_KINDS) for (const seed of seeds) {
      const q = makeQuestion(kind, seed);
      if ("options" in q) {
        expect(q.options.length, `${kind} ${seed}`).toBe(4);
        expect(new Set(q.options).size, `${kind} ${seed} options ซ้ำ`).toBe(4);
        q.options.forEach((_, i) => { const r = check(q, { value: i }); expect(r.ok).toBe(i === q.answer); expect(r.why.startsWith(i === q.answer ? "ถูก" : "ไม่ใช่"), `${kind} ${seed} ${i}: ${r.why}`).toBe(true); });
      }
      if (q.kind === "do-it" || q.kind === "radix-pass") q.parts.forEach((p, k) => {
        expect(new Set(p.options).size, `${kind} ${seed} part ${k}`).toBe(4);
        p.options.forEach((_, i) => { const r = checkPart(q, k, i); expect(r.ok).toBe(i === p.answer); expect(r.why.startsWith(i === p.answer ? "ถูก" : "ไม่ใช่"), `${seed} ${k} ${i}: ${r.why}`).toBe(true); });
      });
    }
  });
  it("order-lines: บรรทัดไม่ซ้ำหลัง trim, สลับแล้วต่างจากเฉลย, ตรวจรับเฉพาะลำดับที่ถูก", () => {
    for (const seed of seeds) {
      const q = makeQuestion("order-lines", seed);
      if (q.kind !== "order-lines") throw new Error();
      expect(new Set(q.sorted.map((l) => l.trim())).size).toBe(q.sorted.length);
      expect(q.shuffled).not.toEqual(q.sorted);
      expect(check(q, { lines: q.sorted }).ok).toBe(true);
      expect(check(q, { lines: [...q.shuffled] }).ok).toBe(false);
    }
  });
});

describe("เฉลยตรงกับเอนจินและสูตร (sorting)", () => {
  const find = (kind: (typeof SORT_KINDS)[number], seed: number) => makeQuestion(kind, seed) as Extract<Question, { options: string[] }>;
  it("partition-result: ตัวเลือกถูกคือผลของ partitionRun", () => {
    for (const seed of seeds) { const q = find("partition-result", seed); expect(q.options[q.answer]).toBe(partitionRun(q.shown[0].cells).arr.join(" ")); }
  });
  it("pivot-index: คำตอบ = q ที่ partitionRun คืน", () => {
    for (const seed of seeds) { const q = find("pivot-index", seed); expect(Number(q.options[q.answer])).toBe(partitionRun(q.shown[0].cells).q); }
  });
  it("exam-lower: คำตอบ = ⌈log₂ n!⌉", () => {
    for (const seed of seeds) { const q = find("exam-lower", seed); const n = Number(/เรียง (\d+) ตัว/.exec(q.prompt)![1]); expect(num(q.options[q.answer])).toBe(decisionBound(n)); }
  });
  it("exam-merge: คำตอบตรงกับ mergeBounds หรือ k / 2k−1", () => {
    for (const seed of seeds) {
      const q = find("exam-merge", seed);
      const max = q.prompt.includes("มากที่สุด");
      const a = num(q.options[q.answer]);
      const m = /A ที่มี (\d+) ตัว/.exec(q.prompt);
      if (m) expect(a).toBe(mergeBounds(Number(m[1]))[max ? 1 : 0]);
      else { const k = Number(/k = (\d+)/.exec(q.prompt)![1]); expect(a).toBe(max ? 2 * k - 1 : k); }
    }
  });
  it("exam-quick: คำตอบตรงกับจำนวนเทียบที่ quickSort นับ", () => {
    for (const seed of seeds) { const q = find("exam-quick", seed); expect(num(q.options[q.answer])).toBe(quickSort(q.shown[0].cells).at(-1)!.vars.cmp); }
  });
  it("stable: ตรงกับตารางหน้า 59", () => {
    for (const seed of seeds) {
      const q = find("stable", seed);
      const stable = ["Bubble Sort", "Insertion Sort", "Mergesort"];
      const asksStable = !q.prompt.includes("ไม่เป็น");
      expect(stable.includes(q.options[q.answer])).toBe(asksStable);
    }
  });
});
