import { describe, expect, it } from "vitest";
import { HASH_KINDS, check, checkPart, makeQuestion, SKILL_KINDS, SKILL_LABEL, type Choice, type ExamNum, type Question } from "@/lib/quiz/hashQuiz";
import { avgProbes, designN, loadFor, openBuild, openSearch } from "@/lib/algorithms/hash";

const seeds = Array.from({ length: 200 }, (_, i) => i + 1);

describe("makeQuestion (hash)", () => {
  it("deterministic ต่อ seed, id = kind:seed, skill มีป้าย", () => {
    for (const kind of HASH_KINDS) for (const seed of [1, 7, 99]) {
      const a = makeQuestion(kind, seed);
      expect(JSON.stringify(makeQuestion(kind, seed))).toBe(JSON.stringify(a));
      expect(a.id).toBe(`${kind}:${seed}`);
      expect(SKILL_LABEL[a.skill], `${kind} ${a.skill}`).toBeTruthy();
      expect(a.skill.startsWith("hash-")).toBe(true);
    }
    for (const kinds of Object.values(SKILL_KINDS)) for (const k of kinds) expect(HASH_KINDS).toContain(k);
  });
  it("200 seed ต่อแบบ: เลือกข้อถูกแล้ว check ผ่าน ข้อผิดมีเหตุผล และ why ขึ้นต้นตรงกับผล", () => {
    for (const kind of HASH_KINDS) for (const seed of seeds) {
      const q = makeQuestion(kind, seed);
      if ("options" in q && "whys" in q) {
        expect(q.answer, `${kind} ${seed}`).toBeGreaterThanOrEqual(0);
        expect(new Set(q.options).size, `${kind} ${seed} options ซ้ำ`).toBe(q.options.length);
        q.options.forEach((_, i) => { const r = check(q, { value: i }); expect(r.ok).toBe(i === q.answer); expect(r.why.startsWith(i === q.answer ? "ถูก" : "ไม่ใช่"), `${kind} ${seed} ${i}: ${r.why}`).toBe(true); });
      }
      if (q.kind === "do-it") q.parts.forEach((p, k) => { expect(new Set(p.options).size).toBe(p.options.length); p.options.forEach((_, i) => { const r = checkPart(q, k, i); expect(r.ok).toBe(i === p.answer); expect(r.why.startsWith(i === p.answer ? "ถูก" : "ไม่ใช่"), `${seed} ${k} ${i}: ${r.why}`).toBe(true); }); });
    }
  });
});

describe("เฉลยมาจากเอนจิน", () => {
  it("build-table: ช่องและ probe length ตรงกับตารางที่ search เจอ", () => {
    for (const seed of seeds) {
      const q = makeQuestion("build-table", seed) as Extract<Question, { kind: "build-table" }>;
      expect(check(q, { rows: q.rows }).ok).toBe(true);
      const b = openBuild({ method: q.method, N: q.N, c: q.c }, q.keys);
      q.keys.forEach((k, i) => expect(openSearch({ method: q.method, N: q.N, c: q.c }, b.table, k)).toEqual({ index: q.rows[i][0], probes: q.rows[i][1] }));
      expect(check(q, { rows: q.rows.map((r) => [r[0], r[1] + 1]) }).ok).toBe(false);
    }
  });
  it("exam-design: N เป็นจำนวนเฉพาะที่ให้ค่าเฉลี่ยตามสูตรไม่เกินเป้า", () => {
    for (const seed of seeds) {
      const q = makeQuestion("exam-design", seed) as ExamNum;
      expect(check(q, { value: q.answer }).ok).toBe(true);
      expect(check(q, { value: q.answer + 2 }).ok).toBe(false);
      const m = q.prompt.match(/ได้ ?(\d+) item|เก็บ (\d+) item/)!;
      const n = +(m[1] ?? m[2]);
      const target = +q.prompt.match(/ไม่เกิน ([\d.]+)/)![1];
      const scheme = q.prompt.includes("linear") ? "linear" : q.prompt.includes("quadratic") ? "quadratic" : "chaining";
      const found = q.prompt.includes("แบบเจอ");
      expect(avgProbes(scheme, n / q.answer, found)).toBeLessThanOrEqual(target + 1e-9);
      expect(q.answer).toBe(designN(n, loadFor(scheme, found, target)));
    }
  });
  it("exam-gcd: จำนวนช่องที่ใช้ = N / gcd", () => {
    for (const seed of seeds) { const q = makeQuestion("exam-gcd", seed) as ExamNum; expect(q.answer).toBeLessThan(+q.prompt.match(/N = (\d+)/)![1] + 1); expect(check(q, { value: q.answer }).ok).toBe(true); }
    const q = (() => { for (const s of seeds) { const x = makeQuestion("exam-gcd", s) as ExamNum; if (x.prompt.includes("× 16)")) return x; } throw new Error("no"); })();
    expect(q.answer).toBe(4); // Hw07 ข้อ 1ก: 0, 16, 32, 48
  });
  it("exam-cluster: ผลรวม = m(m+1)/2 ทั้ง linear และ quadratic (เหมือน Hw07 ข้อ 2)", () => {
    for (const seed of seeds) {
      const q = makeQuestion("exam-cluster", seed) as ExamNum;
      const m = +q.prompt.match(/\((\d+) ตัว/)![1];
      expect(q.answer).toBe((m * (m + 1)) / 2);
    }
  });
  it("exam-sum ตรงกับผลรวมของ probe length", () => { for (const seed of seeds) { const q = makeQuestion("exam-sum", seed) as ExamNum; expect(check(q, { value: q.answer }).ok).toBe(true); expect(check(q, { value: q.answer + 1 }).why).toContain(String(q.answer)); } });
  it("cluster: linear/quadratic เหมือนกันเสมอ, double แยกกัน", () => {
    let dbl = 0, other = 0;
    for (const seed of seeds) {
      const q = makeQuestion("cluster", seed) as Choice;
      const double = q.prompt.startsWith("double");
      expect(q.answer).toBe(double ? 1 : 0);
      if (double) dbl++; else other++;
    }
    expect(dbl).toBeGreaterThan(30); expect(other).toBeGreaterThan(60);
  });
  it("order-lines: เรียงตาม listing และสับแล้วไม่เหมือนเดิม", () => {
    for (const seed of seeds) {
      const q = makeQuestion("order-lines", seed) as Extract<Question, { kind: "order-lines" }>;
      expect(check(q, { lines: q.sorted }).ok).toBe(true);
      expect(JSON.stringify(q.shuffled)).not.toBe(JSON.stringify(q.sorted));
      expect(new Set(q.sorted.map((l) => l.trim())).size).toBe(q.sorted.length); // ปุ่มไม่ซ้ำกัน
    }
  });
});
