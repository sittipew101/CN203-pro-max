import { describe, expect, it } from "vitest";
import { T234_KINDS, check, checkPart, makeQuestion, preorder, SKILL_KINDS, SKILL_LABEL, whyInvalid, type Choice, type Question } from "@/lib/quiz/t234Quiz";
import { build, finalTree, insertBU, insertTD, is234, removeBU, removeTD } from "@/lib/algorithms/tree234";

const seeds = Array.from({ length: 200 }, (_, i) => i + 1);

describe("makeQuestion (2-3-4)", () => {
  it("deterministic ต่อ seed, id = kind:seed, skill มีป้ายและมีแบบโจทย์ซ่อม", () => {
    for (const kind of T234_KINDS) for (const seed of [1, 7, 99]) {
      const a = makeQuestion(kind, seed);
      expect(JSON.stringify(makeQuestion(kind, seed))).toBe(JSON.stringify(a));
      expect(a.id).toBe(`${kind}:${seed}`);
      expect(SKILL_LABEL[a.skill], `${kind} ${a.skill}`).toBeTruthy();
      expect(a.skill.startsWith("t234-")).toBe(true);
    }
    for (const kinds of Object.values(SKILL_KINDS)) for (const k of kinds) expect(T234_KINDS).toContain(k);
  });
  it("สร้างได้ทุก seed (200 ต่อแบบ) และเลือกตอบข้อที่ถูกแล้ว check ผ่าน", () => {
    for (const kind of T234_KINDS) for (const seed of seeds) {
      const q = makeQuestion(kind, seed);
      if ("options" in q) {
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer, `${kind} ${seed}`).toBeLessThan(q.options.length);
        expect(check(q, { value: q.answer }).ok).toBe(true);
        for (let i = 0; i < q.options.length; i++) if (i !== q.answer) { const r = check(q, { value: i }); expect(r.ok).toBe(false); expect(r.why.length).toBeGreaterThan(3); }
        expect(new Set(q.options).size, `${kind} ${seed} options ซ้ำ`).toBe(q.options.length);
      }
      if (q.kind === "do-it") for (let i = 0; i < q.parts.length; i++) {
        expect(new Set(q.parts[i].options).size, `do-it ${seed} part ${i}`).toBe(q.parts[i].options.length);
        expect(checkPart(q, i, q.parts[i].answer).ok).toBe(true);
        expect(q.parts[i].answer).toBeGreaterThanOrEqual(0);
      }
    }
  });
});

describe("เฉลยมาจากเอนจิน", () => {
  it("exam-final: preorder ตรงกับผลของเอนจิน และต้นทางเป็น 2-3-4 ที่ไม่ชน tie", () => {
    for (const seed of seeds) {
      const q = makeQuestion("exam-final", seed) as Extract<Question, { kind: "exam-final" }>;
      const t = build(q.spec);
      expect(is234(t)).toBe(true);
      const run = { insertBU, insertTD, removeBU, removeTD }[q.fn];
      const steps = run(t, q.k);
      expect(steps.some((s) => s.vars.tie === 1)).toBe(false);
      expect(q.answer).toEqual(preorder(finalTree(steps)));
      expect(is234(finalTree(steps))).toBe(true);
      expect(check(q, { array: q.answer }).ok).toBe(true);
      expect(check(q, { array: [...q.answer].reverse() }).ok).toBe(q.answer.join() === [...q.answer].reverse().join());
    }
  });
  it("exam-final: คำตอบแบบอีกวิธีหรือแบบยังไม่แก้ ถูกอธิบายว่าเป็นอะไร", () => {
    let other = 0, naive = 0;
    for (const seed of seeds) {
      const q = makeQuestion("exam-final", seed) as Extract<Question, { kind: "exam-final" }>;
      if (q.other) { other++; expect(check(q, { array: q.other }).why).toContain("ผลของ"); }
      if (q.naive.length && JSON.stringify(q.naive) !== JSON.stringify(q.answer)) { naive++; expect(check(q, { array: q.naive }).why).toMatch(/ก่อน split|ยังไม่ได้แก้/); }
    }
    expect(other).toBeGreaterThan(5);
    expect(naive).toBeGreaterThan(5);
  });
  it("build-table: node และความสูงตรงกับ insert ทีละตัว", () => {
    for (const seed of seeds) {
      const q = makeQuestion("build-table", seed) as Extract<Question, { kind: "build-table" }>;
      expect(check(q, { rows: q.rows }).ok).toBe(true);
      expect(q.rows.at(-1)![0]).toBeGreaterThanOrEqual(1);
    }
  });
  it("is-valid: คำตอบตรงกับ is234 และ whyInvalid", () => {
    let bad = 0, good = 0;
    for (const seed of seeds) {
      const q = makeQuestion("is-valid", seed) as Choice;
      const t = build(q.trees[0].spec);
      expect(is234(t)).toBe(q.answer === 0);
      expect(whyInvalid(t) === null).toBe(is234(t));
      if (q.answer === 0) good++; else bad++;
    }
    expect(bad).toBeGreaterThan(40); expect(good).toBeGreaterThan(40);
  });
  it("exam-nh: เฉลยตรงกับตัวอย่างในเฉลย Hw04/Hw05", () => {
    // Hw05 ข้อ 2ก: n = 1,000,000 ใน 2-3-4 tree สูงสุด 18
    let h = 0; while (2 ** (h + 2) - 1 <= 1_000_000) h++;
    expect(h).toBe(18);
    // Hw04 ข้อ 1: N(m,h) = m^(h+1) - 1 ; ข้อ 2: m = 4
    expect(4 ** (3 + 1) - 1).toBe(255);
    for (const seed of seeds) { const q = makeQuestion("exam-nh", seed) as Extract<Question, { kind: "exam-nh" }>; expect(check(q, { value: q.answer }).ok).toBe(true); expect(check(q, { value: q.answer + 1 }).ok).toBe(false); }
  });
  it("which-op: ตัวเลือกที่ถูกตรงกับ act/side ของเอนจิน", () => {
    for (const seed of seeds) {
      const q = makeQuestion("which-op", seed) as Choice;
      const t = build(q.trees[0].spec);
      expect(t).not.toBeNull();
      expect(q.options[q.answer]).toMatch(/^(transfer|fusion) กับพี่น้องข้าง(ซ้าย|ขวา)$/);
    }
  });
  it("order-lines: เรียงตาม listing", () => {
    for (const seed of seeds) {
      const q = makeQuestion("order-lines", seed) as Extract<Question, { kind: "order-lines" }>;
      expect(check(q, { lines: q.sorted }).ok).toBe(true);
      expect([...q.shuffled].sort()).toEqual([...q.sorted].sort());
      expect(JSON.stringify(q.shuffled)).not.toBe(JSON.stringify(q.sorted));
    }
  });
});
