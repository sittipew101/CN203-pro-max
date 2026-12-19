import { describe, expect, it } from "vitest";
import { STAGE_TOPICS, topicIdOf, topicPlan } from "@/lib/quiz/topicStages";

const SEEDS = Array.from({ length: 200 }, (_, k) => k * 104729 + 3);

describe("ควิซท้ายบทแบบด่านของบทอื่นนอกจาก Heap", () => {
  it("มีครบ 6 บท", () => {
    expect(Object.keys(STAGE_TOPICS).sort()).toEqual(["avl", "btree", "graph", "hash", "sorting", "tree-234"]);
  });

  for (const [topic, def] of Object.entries(STAGE_TOPICS)) {
    it(`${topic}: 200 seed ได้ 5 ด่าน โจทย์ไม่ซ้ำ ชนิดเดียวกันไม่ติดกัน 3 การ์ดมีจริง`, () => {
      for (const seed of SEEDS) {
        const plan = topicPlan(topic, seed, []);
        expect(plan).toHaveLength(5);
        for (let k = 2; k < plan.length; k++) expect(plan[k].kind === plan[k - 1].kind && plan[k].kind === plan[k - 2].kind).toBe(false);
        const ids = plan.filter((s) => s.kind !== "cards").map((s) => topicIdOf(topic, s.kind, s.seed));
        expect(new Set(ids).size).toBe(ids.length);
        for (const s of plan) {
          expect(["cards", ...def.kinds]).toContain(s.kind);
          if (s.cards) { expect(s.cards.length).toBeGreaterThanOrEqual(2); for (const c of s.cards) expect(def.cards.some((x) => x.id === c)).toBe(true); }
        }
      }
    });

    it(`${topic}: พลาดเรื่องพื้นฐานแล้วการ์ดออกบ่อยขึ้น`, () => {
      const count = (weak: string[]) => SEEDS.flatMap((s) => topicPlan(topic, s, weak)).filter((s) => s.kind === "cards").length;
      expect(count([def.cardSkill])).toBeGreaterThan(count([]) * 1.3);
    });

    it(`${topic}: ทุกชนิดโจทย์และการ์ดได้ออกบ้าง`, () => {
      const seen = new Set(SEEDS.flatMap((s) => topicPlan(topic, s, []).map((x) => x.kind)));
      expect([...seen].sort()).toEqual(["cards", ...def.kinds].sort());
    });

    it(`${topic}: ทักษะที่พลาดทำให้ชนิดที่เกี่ยวออกบ่อยขึ้น`, () => {
      const [skill, kinds] = Object.entries(def.skillKinds).find(([, k]) => k.length > 0)!;
      const count = (weak: string[]) => SEEDS.flatMap((s) => topicPlan(topic, s, weak)).filter((s) => kinds.includes(s.kind)).length;
      expect(count([skill])).toBeGreaterThan(count([]) * 1.3);
    });
  }
});
