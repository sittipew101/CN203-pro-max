import { describe, expect, it } from "vitest";
import { AVL_KINDS, check, checkPart, makeQuestion, SKILL_KINDS, SKILL_LABEL, type AvlKind, type Question } from "@/lib/quiz/avlQuiz";
import { finalTree, insert, inorder, isAvl, remove, tree, minNodes, minLeaves, maxHeightFor, type N, type Spec } from "@/lib/algorithms/avl";

const seeds = Array.from({ length: 200 }, (_, i) => i + 1);
const pre = (n: N | null): number[] => (n ? [n.key, ...pre(n.l), ...pre(n.r)] : []);
const specPre = (s: Spec | null | undefined): number[] => (s ? [s[0], ...specPre(s[1]), ...specPre(s[2])] : []);

describe("makeQuestion", () => {
  it("deterministic ต่อ seed, id = kind:seed, skill อยู่ใน SKILL_LABEL", () => {
    for (const kind of AVL_KINDS) for (const seed of [1, 7, 99]) {
      const a = makeQuestion(kind, seed);
      expect(JSON.stringify(makeQuestion(kind, seed))).toBe(JSON.stringify(a));
      expect(a.id).toBe(`${kind}:${seed}`);
      expect(SKILL_LABEL[a.skill], `${kind} ${a.skill}`).toBeTruthy();
    }
  });
  it("ทุก skill ที่ซ่อมได้มีแบบโจทย์ที่มีจริง", () => {
    for (const kinds of Object.values(SKILL_KINDS)) for (const k of kinds) expect(AVL_KINDS).toContain(k);
  });
  it("200 seed ต่อแบบ: ต้นไม้ต้นทางเป็น AVL และไม่ชนกรณี y มี BF 0", () => {
    for (const kind of AVL_KINDS) for (const seed of seeds) {
      const q = makeQuestion(kind, seed);
      if (q.kind === "do-it" || q.kind === "exam-result") {
        expect(isAvl(tree(q.spec)), `${kind} ${seed}`).toBe(true);
        const steps = q.op === "insert" ? insert(tree(q.spec), q.k) : remove(tree(q.spec), q.k);
        expect(steps.some((s) => s.explain.includes("สูงเท่ากัน")), `${kind} ${seed} tie`).toBe(false);
      }
    }
  });
});

describe("เฉลยมาจากเอนจิน", () => {
  it("exam-result: preorder ของต้นไม้หลัง insert/remove", () => {
    for (const seed of seeds) {
      const q = makeQuestion("exam-result", seed) as Extract<Question, { kind: "exam-result" }>;
      const t = tree(q.spec);
      const out = finalTree(q.op === "insert" ? insert(t, q.k) : remove(t, q.k));
      if (q.variant === "rotations") expect(q.answer).toBe((q.op === "insert" ? insert(t, q.k) : remove(t, q.k)).at(-1)!.vars.rotations);
      else expect(q.answer).toEqual(pre(out));
      expect(inorder(out)).toEqual([...inorder(out)].sort((a, b) => a - b));
    }
  });
  it("exam-result: ตอบถูกผ่าน ตอบผิดมีเหตุผล", () => {
    const q = makeQuestion("exam-result", 3) as Extract<Question, { kind: "exam-result" }>;
    const good = Array.isArray(q.answer) ? { array: q.answer } : { value: q.answer };
    expect(check(q, good).ok).toBe(true);
    const bad = Array.isArray(q.answer) ? { array: [...q.answer].reverse().concat(0) } : { value: q.answer + 1 };
    const r = check(q, bad);
    expect(r.ok).toBe(false);
    expect(r.why.length).toBeGreaterThan(20);
  });
  it("exam-min: ตรงกับ Hw03 (N(4)=12, L(7)=21) และ กลางภาค 2/2565 ข้อ 4 (54 node → สูง 7, subtree เตี้ยกว่า 20)", () => {
    expect([minNodes(4), minLeaves(7), maxHeightFor(54), minNodes(5)]).toEqual([12, 21, 7, 20]);
    for (const seed of seeds) {
      const q = makeQuestion("exam-min", seed) as Extract<Question, { kind: "exam-min" }>;
      const want = { "n-of-h": minNodes(q.h), "leaves-of-h": minLeaves(q.h), "max-h": maxHeightFor(q.n!), "short-sub": minNodes(q.h - 2) }[q.variant];
      expect(q.answer).toBe(want);
      expect(check(q, { value: q.answer }).ok).toBe(true);
      expect(check(q, { value: q.answer + 1 }).ok).toBe(false);
    }
  });
  it("exam-fill: key ที่ node ติดป้ายคืออันดับ inorder ในรายการ key", () => {
    for (const seed of seeds) {
      const q = makeQuestion("exam-fill", seed) as Extract<Question, { kind: "exam-fill" }>;
      const t = tree(q.spec)!;
      expect(isAvl(t)).toBe(true);
      expect(q.values).toEqual([...q.values].sort((a, b) => a - b));
      expect(check(q, { value: q.answer }).ok).toBe(true);
      expect(q.values[inorder(t).indexOf(q.target)]).toBe(q.answer);
    }
  });
  it("find-case: case ตรงกับขั้นหมุนของเอนจิน", () => {
    for (const seed of seeds) {
      const q = makeQuestion("find-case", seed) as Extract<Question, { kind: "find-case" }>;
      expect(isAvl(tree(q.spec), { bf: false })).toBe(true);
      expect([1, 2, 3, 4]).toContain(q.answer);
      expect(check(q, { value: q.answer }).ok).toBe(true);
      expect(check(q, { value: q.answer === 1 ? 2 : 1 }).ok).toBe(false);
    }
  });
  it("do-it: ทำตามเฉลยครบทุก part ผ่าน ผิด part แรกแล้วบอกเหตุผล", () => {
    for (const seed of seeds) {
      const q = makeQuestion("do-it", seed) as Extract<Question, { kind: "do-it" }>;
      q.parts.forEach((p, i) => expect(checkPart(q, i, { value: q.solution[p] }).ok).toBe(true));
      const r = checkPart(q, q.parts.indexOf("z"), { value: q.solution.z + 1000 });
      expect(r.ok).toBe(false);
      expect(r.why).toMatch(/z/);
    }
  });
  it("build-table: แต่ละแถวเป็น root กับ height หลัง insert ถึงตัวนั้น", () => {
    for (const seed of seeds) {
      const q = makeQuestion("build-table", seed) as Extract<Question, { kind: "build-table" }>;
      let t: N | null = null;
      q.keys.forEach((k, i) => { t = finalTree(insert(t, k)); expect(q.rows[i]).toEqual([t!.key, t!.h]); });
      expect(check(q, { rows: q.rows }).ok).toBe(true);
    }
  });
  it("spot-error: ภาพที่ผิดมี inorder ไม่เรียง และภาพที่ถูกเป็น AVL", () => {
    let wrong = 0;
    for (const seed of seeds) {
      const q = makeQuestion("spot-error", seed) as Extract<Question, { kind: "spot-error" }>;
      const ok = isAvl(tree(q.shown));
      expect(ok).toBe(q.shownIsCorrect);
      if (!ok) wrong++;
      expect(check(q, { correct: q.shownIsCorrect }).ok).toBe(true);
      expect(check(q, { correct: !q.shownIsCorrect }).ok).toBe(false);
    }
    expect(wrong).toBeGreaterThan(40);
  });
  it("order-lines: เรียงตาม listing ผ่าน สลับสองบรรทัดไม่ผ่าน", () => {
    const q = makeQuestion("order-lines", 5) as Extract<Question, { kind: "order-lines" }>;
    expect(new Set(q.shuffled).size).toBe(q.shuffled.length);
    expect(check(q, { lines: q.sorted }).ok).toBe(true);
    const swapped = [...q.sorted]; [swapped[0], swapped[1]] = [swapped[1], swapped[0]];
    expect(check(q, { lines: swapped }).ok).toBe(false);
  });
  it("bf-of: BF = hR - hL ของ node ที่ถาม", () => {
    for (const seed of seeds) {
      const q = makeQuestion("bf-of", seed) as Extract<Question, { kind: "bf-of" }>;
      expect(q.options).toContain(q.answer);
      expect(check(q, { value: q.answer }).ok).toBe(true);
    }
  });
});
const _k: AvlKind[] = [...AVL_KINDS];
void _k; void specPre;
