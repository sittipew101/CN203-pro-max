import { describe, expect, it } from "vitest";
import { heapPlan, heapPool, heapIdOf, HEAP_CHECK_SECTIONS } from "@/lib/quiz/heapStages";
import { loadSession, saveSession, type Session } from "@/lib/quiz/stored";
import { newDeck } from "@/lib/quiz/session";
import { heapCards } from "@/content/heapCards";

const SEEDS = Array.from({ length: 200 }, (_, k) => k * 104729 + 3);

describe("heap stages", () => {
  it("1.1 ไม่มีกล่องเช็ค ส่วน 1.2 ถึง 1.10 มี", () => {
    expect(heapPool("1.1")).toBeNull();
    expect(HEAP_CHECK_SECTIONS).toEqual(["1.2", "1.3", "1.4", "1.5", "1.6", "1.7", "1.8", "1.9", "1.10"]);
  });

  it("ทุกขอบเขตวางชุดได้ 200 seed: ท้ายบท 5 ด่าน ระหว่างบท 3 ด่าน โจทย์ไม่ซ้ำ ไม่ติดกัน 3", () => {
    for (const scope of ["final", ...HEAP_CHECK_SECTIONS]) for (const seed of SEEDS) {
      const plan = heapPlan(scope, seed, []);
      expect(plan).toHaveLength(scope === "final" ? 5 : 3);
      for (let k = 2; k < plan.length; k++) expect(plan[k].kind === plan[k - 1].kind && plan[k].kind === plan[k - 2].kind).toBe(false);
      const ids = plan.filter((s) => s.kind !== "cards").map((s) => heapIdOf(s.kind, s.seed));
      expect(new Set(ids).size).toBe(ids.length);
      for (const s of plan) if (s.cards) for (const c of s.cards) expect(heapCards.some((x) => x.id === c)).toBe(true);
    }
  });

  it("ระหว่างบทใช้แค่เรื่องที่เรียนมาถึงหัวข้อนั้น", () => {
    for (const seed of SEEDS) for (const s of heapPlan("1.2", seed, [])) expect(["cards", "exam-leaf"]).toContain(s.kind);
  });

  it("ทักษะที่พลาดทำให้ชนิดที่เกี่ยวออกบ่อยขึ้น", () => {
    const count = (weak: string[]) => SEEDS.flatMap((s) => heapPlan("final", s, weak)).filter((s) => s.kind === "match-bigo").length;
    expect(count(["heap-big-o"])).toBeGreaterThan(count([]) * 1.5);
  });
});

describe("stored session", () => {
  const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }; };
  const good: Session = { v: 1, stages: [{ kind: "cards", seed: 1, cards: ["c-def", "c-root"] }, { kind: "fill", seed: 2 }], index: 0, results: [null, null], deck: newDeck(["c-def", "c-root"], 1) };

  it("เก็บแล้วโหลดได้ตรงเดิม", () => {
    const s = mem();
    saveSession(s, "k", good);
    expect(loadSession(s, "k")).toEqual(good);
  });
  it("ค่าที่เสียหรือคนละรุ่นให้เริ่มชุดใหม่", () => {
    const s = mem();
    for (const bad of ["{", "null", "[]", JSON.stringify({ ...good, v: 0 }), JSON.stringify({ ...good, index: 9 }), JSON.stringify({ ...good, results: [null] }), JSON.stringify({ ...good, stages: [{ kind: 3 }] })]) {
      s.setItem("k", bad);
      expect(loadSession(s, "k")).toBeNull();
    }
    expect(loadSession(s, "none")).toBeNull();
    expect(loadSession(undefined, "k")).toBeNull();
  });
});
