import { describe, expect, it } from "vitest";
import { BTREE_KINDS, check, checkPart, makeQuestion, preorder, SKILL_KINDS, SKILL_LABEL, type Choice, type Question } from "@/lib/quiz/btreeQuiz";
import { bBuild, bDelete, bFinal, bHeight, bInsert, bValid } from "@/lib/algorithms/btree";
import { maxHeight } from "@/lib/algorithms/btreeMath";

const seeds = Array.from({ length: 200 }, (_, i) => i + 1);

describe("makeQuestion (B-tree)", () => {
  it("deterministic ต่อ seed, id = kind:seed, skill มีป้ายและมีแบบโจทย์ซ่อม", () => {
    for (const kind of BTREE_KINDS) for (const seed of [1, 7, 99]) {
      const a = makeQuestion(kind, seed);
      expect(JSON.stringify(makeQuestion(kind, seed))).toBe(JSON.stringify(a));
      expect(a.id).toBe(`${kind}:${seed}`);
      expect(SKILL_LABEL[a.skill], `${kind} ${a.skill}`).toBeTruthy();
      expect(a.skill.startsWith("btree-")).toBe(true);
    }
    for (const kinds of Object.values(SKILL_KINDS)) for (const k of kinds) expect(BTREE_KINDS).toContain(k);
  });
  it("สร้างได้ทุก seed (200 ต่อแบบ) และเลือกตอบข้อที่ถูกแล้ว check ผ่าน", () => {
    for (const kind of BTREE_KINDS) for (const seed of seeds) {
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
      }
    }
  });
});

describe("คำอธิบายสอดคล้องกับเฉลย", () => {
  it("ตัวเลือกที่ถูกได้ why ขึ้นต้นด้วย ถูก และตัวผิดขึ้นต้นด้วย ไม่ใช่ (ข้อเลือกตอบและ do-it)", () => {
    for (const kind of BTREE_KINDS) for (const seed of seeds) {
      const q = makeQuestion(kind, seed);
      if ("options" in q && "whys" in q) q.options.forEach((_, i) => { const w = check(q, { value: i }).why; expect(w.startsWith(i === q.answer ? "ถูก" : "ไม่ใช่"), `${kind} ${seed} ${i}: ${w}`).toBe(true); });
      if (q.kind === "do-it") q.parts.forEach((p, k) => p.options.forEach((_, i) => { const w = checkPart(q, k, i).why; expect(w.startsWith(i === p.answer ? "ถูก" : "ไม่ใช่"), `do-it ${seed} ${k} ${i}: ${w}`).toBe(true); }));
    }
  });
});

describe("เฉลยมาจากเอนจิน", () => {
  it("exam-final: preorder ตรงกับผลของเอนจิน และต้นไม้ต้นทางถูกต้อง", () => {
    for (const seed of seeds) {
      const q = makeQuestion("exam-final", seed) as Extract<Question, { kind: "exam-final" }>;
      const t = bBuild(q.spec);
      expect(bValid(t, q.t)).toBe(true);
      const steps = q.op === "insert" ? bInsert(t, q.t, q.k) : bDelete(t, q.t, q.k);
      expect(q.answer).toEqual(preorder(bFinal(steps)));
      expect(bValid(bFinal(steps), q.t)).toBe(true);
      expect(check(q, { array: q.answer }).ok).toBe(true);
    }
  });
  it("exam-final: คำตอบที่เป็นต้นไม้ก่อนทำหรือระหว่างทางถูกอธิบาย", () => {
    let before = 0, mid = 0;
    for (const seed of seeds) {
      const q = makeQuestion("exam-final", seed) as Extract<Question, { kind: "exam-final" }>;
      if (JSON.stringify(q.before) !== JSON.stringify(q.answer)) { before++; expect(check(q, { array: q.before }).why).toContain("ก่อน"); }
      const m = q.mid.find((x) => JSON.stringify(x) !== JSON.stringify(q.answer) && JSON.stringify(x) !== JSON.stringify(q.before));
      if (m) { mid++; expect(check(q, { array: m }).why).toContain("ระหว่างทาง"); }
    }
    expect(before).toBeGreaterThan(50);
    expect(mid).toBeGreaterThan(5);
  });
  it("build-table: node และความสูงตรงกับ insert ทีละตัว", () => {
    for (const seed of seeds) {
      const q = makeQuestion("build-table", seed) as Extract<Question, { kind: "build-table" }>;
      expect(check(q, { rows: q.rows }).ok).toBe(true);
    }
  });
  it("is-valid: คำตอบตรงกับ bValid", () => {
    let bad = 0, good = 0;
    for (const seed of seeds) {
      const q = makeQuestion("is-valid", seed) as Choice;
      const t = +(q.prompt.match(/t = (\d)/)![1]);
      expect(bValid(bBuild(q.trees[0].spec), t)).toBe(q.answer === 0);
      if (q.answer === 0) good++; else bad++;
    }
    expect(bad).toBeGreaterThan(40); expect(good).toBeGreaterThan(40);
  });
  it("exam-nh: เฉลยตรงกับเฉลย Hw05 และตัวเลือกผิดมีเหตุผล", () => {
    expect(maxHeight(1_000_000, 2)).toBe(18);
    expect(maxHeight(1_000_000, 4)).toBe(9);
    for (const seed of seeds) {
      const q = makeQuestion("exam-nh", seed) as Extract<Question, { kind: "exam-nh" }>;
      expect(check(q, { value: q.answer }).ok).toBe(true);
      const r = check(q, { value: q.answer + 1 });
      expect(r.ok).toBe(false);
      expect(r.why).toContain(String(q.answer));
    }
  });
  it("which-case: ข้อที่ถูกมีเหตุผลจากเอนจินและตัวผิดบอกข้อที่ถูก", () => {
    for (const seed of seeds) {
      const q = makeQuestion("which-case", seed) as Choice;
      const wrong = q.answer === 0 ? 1 : 0;
      expect(check(q, { value: wrong }).why).toContain(q.options[q.answer]);
    }
  });
  it("exam-order: แบบที่ถูกเตี้ยกว่าจริง", () => {
    for (const seed of seeds) {
      const q = makeQuestion("exam-order", seed) as Choice;
      const m = [...q.prompt.matchAll(/แบบที่ \d: ([\d, ]+)/g)].map((x) => x[1].split(", ").map(Number));
      const h = m.map((xs) => { let r: ReturnType<typeof bFinal> = null; for (const x of xs) r = bFinal(bInsert(r, 2, x)); return bHeight(r); });
      expect(h[q.answer]).toBeLessThan(h[1 - q.answer]);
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
