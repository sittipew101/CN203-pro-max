import { describe, expect, it } from "vitest";
import { answerCard, checkFill, currentCard, deckDone, makeFill, newDeck, nextOrder, planSession, type Deck } from "@/lib/quiz/session";
import { rng } from "@/lib/quiz/rng";
import { heapCode } from "@/lib/algorithms/heap";

const SEEDS = Array.from({ length: 200 }, (_, k) => k * 7919 + 1);
const CARDS = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9"];
// มีโจทย์ต่างกันแค่ 7 แบบต่อชนิด เพื่อบังคับให้ต้องหลบโจทย์ซ้ำ
const idOf = (k: string, s: number) => `${k}:${s % 7}`;

describe("planSession", () => {
  it("ได้ครบจำนวนด่าน ไม่มีชนิดเดียวกันติดกัน 3 ด่าน โจทย์และการ์ดไม่ซ้ำ", () => {
    for (const seed of SEEDS) for (const length of [3, 5]) for (const kinds of [["cards", "a", "b"], ["a", "b"], ["cards", "a"], ["cards", "a", "b", "c", "d"]]) {
      const plan = planSession({ seed, length, kinds, idOf, cardPool: CARDS });
      expect(plan).toHaveLength(length);
      for (let k = 2; k < plan.length; k++) expect(plan[k].kind === plan[k - 1].kind && plan[k].kind === plan[k - 2].kind).toBe(false);
      const ids = plan.filter((s) => s.kind !== "cards").map((s) => idOf(s.kind, s.seed));
      expect(new Set(ids).size).toBe(ids.length);
      const cards = plan.flatMap((s) => s.cards ?? []);
      expect(new Set(cards).size).toBe(cards.length);
      for (const s of plan) if (s.kind === "cards") expect(s.cards!.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("เดิมพันแบบเดิมได้ชุดเดิม", () => {
    const o = { seed: 42, length: 5, kinds: ["cards", "a", "b"], idOf, cardPool: CARDS };
    expect(planSession(o)).toEqual(planSession(o));
  });

  it("ชนิดที่มีน้ำหนักมากกว่าออกบ่อยกว่า", () => {
    let heavy = 0, light = 0;
    for (const seed of SEEDS) for (const s of planSession({ seed, length: 5, kinds: ["a", "b", "c"], weights: { a: 3 }, idOf })) {
      if (s.kind === "a") heavy++;
      if (s.kind === "b") light++;
    }
    expect(heavy).toBeGreaterThan(light * 1.5);
  });
});

describe("nextOrder", () => {
  it("เหลือ 1 ใบก็คืนใบนั้น", () => expect(nextOrder(["x"], "x", rng(1))).toEqual(["x"]));
  it("เหลือ 2 ใบและใบท้ายคือใบที่เพิ่งเห็น: ยึดกฎไม่ติดกันแม้ลำดับจะเหมือนเดิม", () => {
    for (const seed of SEEDS) expect(nextOrder(["x", "y"], "y", rng(seed))).toEqual(["x", "y"]);
  });
  it("เหลือ 2 ใบและใบที่เพิ่งเห็นจำได้แล้ว: สลับลำดับ", () => {
    for (const seed of SEEDS) expect(nextOrder(["x", "y"], "z", rng(seed))).toEqual(["y", "x"]);
  });
  it("3 ใบขึ้นไป: ลำดับใหม่ต่างจากเดิม และใบแรกไม่ใช่ใบที่เพิ่งเห็น", () => {
    for (const seed of SEEDS) for (const n of [3, 4, 5, 9]) {
      const prev = CARDS.slice(0, n);
      for (const last of [prev[n - 1], "other"]) {
        const next = nextOrder(prev, last, rng(seed));
        expect([...next].sort()).toEqual([...prev].sort());
        expect(next).not.toEqual(prev);
        expect(next[0]).not.toBe(last);
      }
    }
  });
});

describe("deck", () => {
  it("ตอบสุ่มแล้วจบได้ ทุกรอบใหม่ไม่ติดกับใบก่อน และลำดับไม่เหมือนรอบก่อน (ยกเว้นกรณี 2 ใบ)", () => {
    for (const seed of SEEDS) {
      const r = rng(seed + 1);
      let d: Deck = newDeck(CARDS.slice(0, 4), seed);
      expect(d.order).toHaveLength(4);
      const shown: string[] = [];
      let missed: string[] = [];
      let steps = 0;
      while (!deckDone(d)) {
        const card = currentCard(d)!;
        if (shown.length) expect(card === shown.at(-1) && d.order.length > 1 && d.pos === 0).toBe(false);
        const remembered = r() < 0.5;
        const before = d.pass;
        if (!remembered) missed.push(card);
        shown.push(card);
        d = answerCard(d, remembered);
        if (d.pass !== before && !deckDone(d)) {
          if (missed.length > 2) expect(d.order).not.toEqual(missed);
          expect(d.order).toEqual(expect.arrayContaining(missed));
          expect(d.order).toHaveLength(missed.length);
          missed = [];
        }
        expect(++steps).toBeLessThan(400);
      }
      expect([...d.known].sort()).toEqual(CARDS.slice(0, 4).sort());
    }
  });

  it("จำได้หมดรอบแรก pass ยังเป็น 0", () => {
    let d = newDeck(["a", "b", "c"], 5);
    while (!deckDone(d)) d = answerCard(d, true);
    expect(d.pass).toBe(0);
  });

  it("state เป็น JSON ล้วน เก็บแล้วโหลดต่อได้ตรงเดิม", () => {
    let d = newDeck(CARDS.slice(0, 5), 9);
    d = answerCard(answerCard(d, false), true);
    expect(JSON.parse(JSON.stringify(d))).toEqual(d);
  });
});

describe("makeFill", () => {
  it("ช่องว่าง 2 ช่อง เติมคำตอบแล้วได้บรรทัดเดิมจากสไลด์ คำตอบอยู่ในตัวเลือก", () => {
    for (const seed of SEEDS) {
      const q = makeFill(seed);
      expect(q.answers).toHaveLength(2);
      // ช่องต้องอยู่คนละบรรทัดและคำตอบต่างกัน ไม่งั้นสลับช่องก็ยังถูก เช่น swap(A[i], A[0])
      expect(q.answers[0]).not.toBe(q.answers[1]);
      const lineOf = (b: number) => q.lines.findIndex((segs) => segs.some((x) => typeof x !== "string" && x.blank === b));
      expect(lineOf(0)).not.toBe(lineOf(1));
      const src = heapCode[q.fn];
      const filled = q.lines.map((segs) => segs.map((x) => (typeof x === "string" ? x : q.answers[x.blank])).join(""));
      const at = src.indexOf(filled[0]);
      expect(at).toBeGreaterThan(0);
      expect(filled).toEqual(src.slice(at, at + filled.length));
      const bank = [...q.bank];
      for (const a of q.answers) { const k = bank.indexOf(a); expect(k).toBeGreaterThanOrEqual(0); bank.splice(k, 1); }
      expect(q.bank.length).toBe(4);
      expect(checkFill(q, q.answers).ok).toBe(true);
      expect(checkFill(q, [q.answers[1], q.answers[0]]).ok).toBe(false);
      expect(checkFill(q, [null, q.answers[1]]).ok).toBe(false);
    }
  });
  it("id บอกเนื้อหา seed ต่างกันแต่โจทย์เดียวกันได้ id เดียวกัน", () => {
    const ids = new Set(SEEDS.map((s) => makeFill(s).id));
    expect(ids.size).toBeGreaterThan(10);
  });
});
