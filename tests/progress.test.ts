import { describe, expect, it } from "vitest";
import { accuracyPercent, createProgress, learnedPercent, type StorageLike } from "@/lib/progress";

const ids = ["heap-1-1", "heap-1-2", "heap-1-3", "heap-1-4"];
const mem = (init: Record<string, string> = {}): StorageLike & { data: Record<string, string> } => {
  const data = { ...init };
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => void (data[k] = v) };
};

describe("progress", () => {
  it("จบหัวข้อแล้วจำได้ข้ามการสร้าง store ใหม่ (รีเฟรชหน้า)", () => {
    const st = mem();
    createProgress(st, ids).markDone("heap-1-2");
    expect([...createProgress(st, ids).done()]).toEqual(["heap-1-2"]);
  });
  it("ไม่มี storage, JSON พัง, รูปแบบผิด: คืนค่าว่าง ไม่ throw และเขียนทับได้", () => {
    for (const st of [undefined, mem({ "cn203-progress-v1": "{not json" }), mem({ "cn203-progress-v1": '"x"' }), mem({ "cn203-progress-v1": '{"done":5}' })]) {
      const p = createProgress(st, ids);
      expect(p.done().size).toBe(0);
      expect(p.accuracy()).toEqual({});
      p.markDone("heap-1-1");
      expect(p.done().has("heap-1-1")).toBe(true);
    }
  });
  it("storage ที่ throw (โหมดส่วนตัว/เต็ม) ไม่ทำให้หน้าพัง", () => {
    const bad: StorageLike = { getItem: () => { throw new Error("denied"); }, setItem: () => { throw new Error("full"); } };
    const p = createProgress(bad, ids);
    expect(() => p.markDone("heap-1-1")).not.toThrow();
    expect(p.done().has("heap-1-1")).toBe(true);
  });
  it("id ที่ไม่มีใน topics แล้วถูกทิ้งตอนอ่าน", () => {
    const st = mem({ "cn203-progress-v1": JSON.stringify({ done: ["heap-1-1", "gone-9"], answers: {} }) });
    expect([...createProgress(st, ids).done()]).toEqual(["heap-1-1"]);
    expect(() => createProgress(mem(), ids).markDone("nope")).not.toThrow();
    expect(createProgress(mem(), ids).done().size).toBe(0);
  });
  it("ตอบข้อเดิมซ้ำ (รีเฟรชกลางควิซ) ไม่นับซ้ำ ใช้คำตอบแรก", () => {
    const st = mem();
    const p = createProgress(st, ids);
    p.record("do-it:1", "heap-sift-down", false);
    p.record("do-it:1", "heap-sift-down", true);
    p.record("do-it:1", "heap-sift-down", true);
    expect(createProgress(st, ids).accuracy()).toEqual({ "heap-sift-down": { right: 0, total: 1 } });
  });
  it("weakest เรียงจากแม่นน้อยสุด และไม่รวมทักษะที่ตอบถูกหมด", () => {
    const p = createProgress(mem(), ids);
    p.record("a:1", "s-good", true);
    p.record("b:1", "s-mid", true); p.record("b:2", "s-mid", false);
    p.record("c:1", "s-bad", false); p.record("c:2", "s-bad", false);
    expect(p.weakest(5)).toEqual(["s-bad", "s-mid"]);
    expect(p.weakest(1)).toEqual(["s-bad"]);
  });
  it("เปอร์เซ็นต์: ที่เรียน = จบ/ทั้งหมด, ความแม่น = ถูก/ตอบ ไม่มีข้อมูลเป็น null ไม่ใช่ 0 หรือ NaN", () => {
    expect(learnedPercent(new Set(["heap-1-1"]), ids)).toBe(25);
    expect(learnedPercent(new Set(), [])).toBeNull();
    expect(accuracyPercent({ a: { right: 3, total: 4 }, b: { right: 1, total: 4 } })).toBe(50);
    expect(accuracyPercent({})).toBeNull();
  });
});

describe("weakest: ทำถูกต่อเนื่องแล้วหลุด", () => {
  it("ผิดหนึ่งครั้งขึ้นเป็นจุดอ่อน ถูกติดกันสองข้อล่าสุดแล้วหายไป", () => {
    const p = createProgress(mem(), ids);
    p.record("a:1", "s1", false);
    expect(p.weakest(3)).toEqual(["s1"]);
    p.record("a:2", "s1", true);
    expect(p.weakest(3)).toEqual(["s1"]);
    p.record("a:3", "s1", true);
    expect(p.weakest(3)).toEqual([]);
    p.record("a:4", "s1", false);
    expect(p.weakest(3)).toEqual(["s1"]);
  });
});

describe("แยกต่อบท", () => {
  it("accuracy/weakest กรองตาม prefix ของ skill", () => {
    const p = createProgress(undefined, []);
    p.record("a", "heap-x", false);
    p.record("b", "avl-y", false);
    p.record("c", "avl-y", true);
    expect(Object.keys(p.accuracy("avl"))).toEqual(["avl-y"]);
    expect(p.weakest(3, "heap")).toEqual(["heap-x"]);
    expect(p.weakest(3, "avl")).toEqual(["avl-y"]);
    expect(Object.keys(p.accuracy()).sort()).toEqual(["avl-y", "heap-x"]);
  });
});
