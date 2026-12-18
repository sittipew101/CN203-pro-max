import { describe, expect, it } from "vitest";
import { build, finalTree, height, inorder, insertBU, insertTD, is234, removeBU, removeTD, search, shape, type Spec } from "@/lib/algorithms/tree234";
import { rng } from "@/lib/quiz/rng";

const T = (s: Spec) => build(s);
const sh = (steps: ReturnType<typeof insertBU>) => shape(finalTree(steps));

// สไลด์หน้า 17-20: bottom-up insert
describe("insert bottom-up (สไลด์หน้า 17-21)", () => {
  const base: Spec = [[15, 24], [[12]], [[18]], [[32, 35]]];
  it("insert 27 ไม่ล้น", () => {
    expect(sh(insertBU(T(base), 27))).toEqual([[15, 24], [[12]], [[18]], [[27, 32, 35]]]);
  });
  it("insert 30 ล้นแล้ว split: 27 30 | 32 ขึ้น | 35", () => {
    const t = build([[15, 24], [[12]], [[18]], [[27, 32, 35]]]);
    expect(sh(insertBU(t, 30))).toEqual([[15, 24, 32], [[12]], [[18]], [[27, 30]], [[35]]]);
  });
  it("Ex1: ใส่ 4 6 12 15 ลงต้นไม้ว่าง", () => {
    let t = null as ReturnType<typeof build>;
    for (const k of [4, 6, 12, 15]) t = finalTree(insertBU(t, k));
    expect(shape(t)).toEqual([[12], [[4, 6]], [[15]]]);
  });
  it("Ex2: insert 10 split สองชั้น", () => {
    const t = build([[5, 12, 15], [[3, 4]], [[6, 8, 11]], [[13, 14]], [[17]]]);
    expect(sh(insertBU(t, 10))).toEqual([[12], [[5, 10], [[3, 4]], [[6, 8]], [[11]]], [[15], [[13, 14]], [[17]]]]);
  });
  it("Hw04 ข้อ 3: insert 6 (สอบกลางภาค 2547)", () => {
    const t = build([[12], [[2, 7, 10], [[1]], [[3, 4, 5]], [[9]], [[11]]], [[15], [[14]], [[17]]]]);
    expect(sh(insertBU(t, 6))).toEqual([[7, 12], [[2, 5], [[1]], [[3, 4]], [[6]]], [[10], [[9]], [[11]]], [[15], [[14]], [[17]]]]);
  });
});

// สไลด์หน้า 24-26 และ Hw04 ข้อ 4: top-down insert
describe("insert top-down", () => {
  it("สไลด์ insert 30: split 10 15 24 และ 27 32 35 ระหว่างทาง", () => {
    const t = build([[10, 15, 24], [[2, 8]], [[12]], [[18]], [[27, 32, 35]]]);
    expect(sh(insertTD(t, 30))).toEqual([[15], [[10], [[2, 8]], [[12]]], [[24, 32], [[18]], [[27, 30]], [[35]]]]);
  });
  const hw = (): Spec => [[30, 50, 70], [[10, 15, 25]], [[35, 40]], [[60]], [[80, 84, 87]]];
  it("Hw04 ข้อ 4ก: insert 20", () => {
    expect(sh(insertTD(build(hw()), 20))).toEqual([[50], [[15, 30], [[10]], [[20, 25]], [[35, 40]]], [[70], [[60]], [[80, 84, 87]]]]);
  });
  it("Hw04 ข้อ 4ข: insert 90 ลงผลลัพธ์ของ (ก)", () => {
    const a = finalTree(insertTD(build(hw()), 20));
    expect(sh(insertTD(a, 90))).toEqual([[50], [[15, 30], [[10]], [[20, 25]], [[35, 40]]], [[70, 84], [[60]], [[80]], [[87, 90]]]]);
  });
});

// หน้า 27-31 และ Hw04 ข้อ 5-6: bottom-up delete
describe("delete bottom-up", () => {
  it("สไลด์ delete 24: แทนด้วย successor 27", () => {
    const t = build([[10, 15, 24], [[2, 8]], [[12]], [[18]], [[27, 32, 35]]]);
    expect(sh(removeBU(t, 24))).toEqual([[10, 15, 27], [[2, 8]], [[12]], [[18]], [[32, 35]]]);
  });
  it("สไลด์ transfer: delete 10", () => {
    const t = build([[4, 9], [[2]], [[6, 8]], [[10]]]);
    expect(sh(removeBU(t, 10))).toEqual([[4, 8], [[2]], [[6]], [[9]]]);
  });
  it("สไลด์ fusion: delete 15", () => {
    const t = build([[9, 14], [[2, 5, 7]], [[10]], [[15]]]);
    expect(sh(removeBU(t, 15))).toEqual([[9], [[2, 5, 7]], [[10, 14]]]);
  });
  it("สไลด์ fusion ต่อเนื่อง: delete 14 (หน้า 31)", () => {
    const t = build([[11], [[6], [[5]], [[8, 10]]], [[15], [[14]], [[17]]]]);
    expect(sh(removeBU(t, 14))).toEqual([[6, 11], [[5]], [[8, 10]], [[15, 17]]]);
  });
  it("Hw04 ข้อ 5: delete 17", () => {
    const t = build([[12], [[2, 7, 10], [[1]], [[3, 4, 5]], [[9]], [[11]]], [[15], [[14]], [[17]]]]);
    expect(sh(removeBU(t, 17))).toEqual([[10], [[2, 7], [[1]], [[3, 4, 5]], [[9]]], [[12], [[11]], [[14, 15]]]]);
  });
  it("Hw04 ข้อ 6: delete 2", () => {
    const t = build([[4], [[2], [[1]], [[3]]], [[6, 8], [[5]], [[7]], [[9]]]]);
    expect(sh(removeBU(t, 2))).toEqual([[6], [[4], [[1, 3]], [[5]]], [[8], [[7]], [[9]]]]);
  });
});

// เอกสาร TopDownDeletion: ตัวอย่าง remove 40
describe("delete top-down", () => {
  const big = (): Spec => [[40], [[20], [[14], [[10]], [[18]]], [[32], [[25]], [[33]]]], [[50], [[43], [[42]], [[47]]], [[62, 70, 79], [[57, 60]], [[66]], [[74]], [[81]]]]];
  it("ต้นไม้ตัวอย่างเป็น 2-3-4 ที่ถูกต้อง", () => {
    expect(is234(build(big()))).toBe(true);
  });
  it("remove 40 ได้ root 20 42 62", () => {
    const steps = removeTD(build(big()), 40);
    expect(sh(steps)).toEqual([[20, 42, 62], [[14], [[10]], [[18]]], [[32], [[25]], [[33]]], [[50], [[43, 47]], [[57, 60]]], [[70, 79], [[66]], [[74]], [[81]]]]);
  });
  it("ระหว่างทางมี transfer 62 ขึ้น root และ fusion 42-47", () => {
    const text = removeTD(build(big()), 40).map((s) => s.explain).join("\n");
    expect(text).toContain("transfer");
    expect(text).toContain("fusion");
  });
  it("ลบ key ที่ไม่มี: ต้นไม้ไม่เปลี่ยน", () => {
    const t = build(big());
    expect(sh(removeTD(t, 99))).toEqual(shape(t));
  });
});

describe("search และความสูง", () => {
  const t = build([[10, 15, 24], [[2, 8]], [[12]], [[18]], [[32, 35]]]);
  it("search 35 เจอ", () => expect(search(t, 35).at(-1)!.explain).toContain("เจอ"));
  it("search 17 ไม่เจอ", () => expect(search(t, 17).at(-1)!.explain).toContain("ไม่เจอ"));
  it("height", () => expect(height(t)).toBe(1));
});

describe("สุ่ม 200+ ชุด", () => {
  for (const mode of ["BU", "TD"] as const) {
    it(`insert/remove แบบ ${mode} ตรงกับ Set และยังเป็น 2-3-4 ทุก step`, () => {
      for (let seed = 1; seed <= 220; seed++) {
        const r = rng(seed * 7 + (mode === "BU" ? 1 : 2));
        const set = new Set<number>();
        let t: ReturnType<typeof build> = null;
        const ops = 25 + Math.floor(r() * 25);
        for (let i = 0; i < ops; i++) {
          const k = Math.floor(r() * 40);
          const ins = r() < 0.6;
          const steps = ins ? (mode === "BU" ? insertBU(t, k) : insertTD(t, k)) : (mode === "BU" ? removeBU(t, k) : removeTD(t, k));
          if (ins) set.add(k); else set.delete(k);
          t = finalTree(steps);
          expect(is234(t), `seed ${seed} op ${i}`).toBe(true);
          expect(inorder(t)).toEqual([...set].sort((a, b) => a - b));
        }
      }
    });
  }
  it("top-down insert ไม่เคยทำให้ node ล้น (ไม่มี 5-node ระหว่างทาง)", () => {
    for (let seed = 1; seed <= 100; seed++) {
      const r = rng(seed);
      let t: ReturnType<typeof build> = null;
      for (let i = 0; i < 30; i++) {
        const steps = insertTD(t, Math.floor(r() * 60));
        const maxKeys = (n: NonNullable<typeof t>): number => Math.max(n.keys.length, ...n.kids.map(maxKeys));
        for (const s of steps) if (s.state.root) expect(maxKeys(s.state.root)).toBeLessThanOrEqual(4);
        for (const s of steps) if (s.state.root) expect(s.state.root.keys.length).toBeLessThanOrEqual(3);
        t = finalTree(steps);
      }
    }
  });
  it("top-down remove ไม่เคยทำให้ node ว่างระหว่างทาง", () => {
    for (let seed = 1; seed <= 100; seed++) {
      const r = rng(seed + 999);
      let t: ReturnType<typeof build> = null;
      for (let i = 0; i < 30; i++) t = finalTree(insertTD(t, Math.floor(r() * 60)));
      for (let i = 0; i < 20; i++) {
        const steps = removeTD(t, inorder(t)[Math.floor(r() * Math.max(1, inorder(t).length))] ?? 0);
        const empty = (n: NonNullable<typeof t>): boolean => n.keys.length === 0 || n.kids.some(empty);
        for (const s of steps) if (s.state.root) expect(empty(s.state.root)).toBe(false);
        t = finalTree(steps);
      }
    }
  });
});

import { mwBuild, mwSearch } from "@/lib/algorithms/multiway";
describe("multi-way search (สไลด์หน้า 10-11)", () => {
  const slide = () => mwBuild({ k: [50, 60, 80], c: { 0: { k: [30, 35] }, 1: { k: [58, 59], c: { 0: { k: [52, 54], c: { 2: { k: [57], c: { 0: { k: [55, 56] } } } } } } }, 2: { k: [63, 70, 73], c: { 0: { k: [61, 62] } } }, 3: { k: [96] } } });
  it("search 62 สำเร็จ ผ่าน root → 63 70 73 → 61 62", () => {
    const s = mwSearch(slide(), 62);
    expect(s.at(-1)!.found).toBe(true);
    expect(s.map((x) => x.node?.keys.join(" "))).toEqual(["50 60 80", "63 70 73", "61 62", "61 62"]);
  });
  it("search 51 ไม่สำเร็จที่ลิงก์ว่างใต้ 52 54", () => {
    const s = mwSearch(slide(), 51);
    expect(s.at(-1)!.found).toBe(false);
    expect(s.at(-1)!.explain).toContain("ว่าง");
    expect(s.length).toBe(4);
  });
});
