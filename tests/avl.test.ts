import { describe, expect, it } from "vitest";
import { avlCode, build, finalTree, height, inorder, insert, isAvl, minLeaves, minNodes, remove, shape, tree, type N } from "@/lib/algorithms/avl";

// รูปต้นไม้เป็น [key, ซ้าย, ขวา] เทียบแบบไม่สนใจ id/h
const S = (n: N | null): unknown => shape(n);
const T = (spec: Parameters<typeof tree>[0]) => tree(spec);
const rotations = (steps: ReturnType<typeof insert>) => steps.filter((s) => s.vars.case !== undefined && s.explain.startsWith("หมุน")).map((s) => s.vars.case);

describe("นิยาม (สไลด์หน้า 3-5)", () => {
  it("ต้นไม้ว่างสูง -1, node เดียวสูง 0, BF = hR - hL", () => {
    expect(height(null)).toBe(-1);
    expect(height(T([6]))).toBe(0);
    expect(height(T([6, [3], [8]]))).toBe(1);
  });
  it("(e) สามตัวที่ไม่ใช่ AVL และ (d) ที่เป็น", () => {
    expect(isAvl(T([6, [3, [1]]]))).toBe(false);
    expect(isAvl(T([6, [3, null, [5]]]))).toBe(false);
    expect(isAvl(T([6, null, [8, [7]]]))).toBe(false);
    expect(isAvl(T([6, null, [8, null, [9]]]))).toBe(false);
    expect(isAvl(T([6, [3], [8]]))).toBe(true);
  });
  it("(f) เป็น AVL (g) ไม่ใช่", () => {
    expect(isAvl(T([44, [17, null, [32]], [78, [50, [48], [62]], [88]]]))).toBe(true);
    expect(isAvl(T([40, [20, [10, [5], [15, [12]]], [30]], [50, [45, null, [47]], [60]]]))).toBe(false);
  });
});

describe("insert (สไลด์หน้า 9-18)", () => {
  it("ตัวอย่าง 1: insert 92 ได้ case 1 (single)", () => {
    const t = T([36, [27, [11]], [54, [42], [71, [63], [88]]]]);
    const steps = insert(t, 92);
    expect(S(finalTree(steps))).toEqual(S(T([36, [27, [11]], [71, [54, [42], [63]], [88, null, [92]]]])));
    expect(rotations(steps)).toEqual([1]);
    const found = steps.find((s) => s.vars.x !== undefined)!;
    expect([found.vars.z, found.vars.y, found.vars.x, found.vars.w]).toEqual([54, 71, 88, 92]);
  });
  it("ตัวอย่าง 2: insert 54 ได้ case 4 (double)", () => {
    const t = T([44, [17, null, [32]], [78, [50, [48], [62]], [88]]]);
    const steps = insert(t, 54);
    expect(S(finalTree(steps))).toEqual(S(T([44, [17, null, [32]], [62, [50, [48], [54]], [78, null, [88]]]])));
    expect(rotations(steps)).toEqual([4]);
  });
  it("insert ที่ไม่ทำให้เสียสมดุล (หน้า 10) ไม่หมุน", () => {
    const t = T([78, [50, null, [62]], [88]]);
    expect(rotations(insert(t, 48))).toEqual([]);
    expect(S(finalTree(insert(t, 48)))).toEqual(S(T([78, [50, [48], [62]], [88]])));
  });
  it("key ซ้ำไม่เปลี่ยนต้นไม้", () => {
    const t = T([5, [3], [8]]);
    expect(S(finalTree(insert(t, 3)))).toEqual(S(t));
  });
  it("Hw03 ข้อ 3(ก) / กลางภาค 2548 ข้อ 4(ก): insert 52", () => {
    const t = T([62, [44, [17], [50, [48], [54]]], [78, null, [88]]]);
    const steps = insert(t, 52);
    expect(S(finalTree(steps))).toEqual(S(T([62, [50, [44, [17], [48]], [54, [52]]], [78, null, [88]]])));
    expect(rotations(steps)).toEqual([1]);
  });
});

describe("remove (สไลด์หน้า 19-34)", () => {
  const base = () => T([44, [17, null, [32]], [78, [50, [48], [62]], [88]]]);
  it("ตัวอย่าง 3: ลบ 32 (ไม่มีลูก) ได้ case 3", () => {
    const steps = remove(base(), 32);
    expect(S(finalTree(steps))).toEqual(S(T([50, [44, [17], [48]], [78, [62], [88]]])));
    expect(rotations(steps as never)).toEqual([3]);
  });
  it("ตัวอย่าง 4: ลบ 17 (ลูกเดียว) ได้ case 3", () => {
    expect(S(finalTree(remove(base(), 17)))).toEqual(S(T([50, [44, [32], [48]], [78, [62], [88]]])));
  });
  it("ตัวอย่าง 5: ลบ 44 ใช้ inorder successor 48 และไม่ต้องหมุน", () => {
    const steps = remove(base(), 44);
    expect(S(finalTree(steps))).toEqual(S(T([48, [17, null, [32]], [78, [50, null, [62]], [88]]])));
    expect(rotations(steps as never)).toEqual([]);
  });
  it("ตัวอย่าง 6: ลบ 78 y มี BF 0 เลือก x ได้สองแบบ", () => {
    const single = remove(base(), 78, "single");
    expect(S(finalTree(single))).toEqual(S(T([44, [17, null, [32]], [50, [48], [88, [62]]]])));
    expect(rotations(single as never)).toEqual([2]);
    const dbl = remove(base(), 78, "double");
    expect(S(finalTree(dbl))).toEqual(S(T([44, [17, null, [32]], [62, [50, [48]], [88]]])));
    expect(rotations(dbl as never)).toEqual([4]);
  });
  it("ตัวอย่าง 7: ลบ 9 หมุนสองรอบ (case 1 แล้ว case 4) ตรวจต่อจนถึง root", () => {
    const t = T([9, [4, [2, [1], [3]], [7, [5, null, [6]], [8]]], [11, [10], [12, null, [13]]]]);
    const steps = remove(t, 9);
    expect(S(finalTree(steps))).toEqual(S(T([7, [4, [2, [1], [3]], [5, null, [6]]], [10, [8], [12, [11], [13]]]])));
    expect(rotations(steps as never)).toEqual([1, 4]);
  });
  it("Hw03 ข้อ 3(ข): ลบ 62 (root) ใช้ successor 78 แล้ว double rotation", () => {
    const t = T([62, [44, [17], [50, [48], [54]]], [78, null, [88]]]);
    const steps = remove(t, 62);
    expect(S(finalTree(steps))).toEqual(S(T([50, [44, [17], [48]], [78, [54], [88]]])));
    expect(rotations(steps as never)).toEqual([4]);
    expect(steps.some((s) => s.explain.includes("78"))).toBe(true);
  });
  it("ลบ key ที่ไม่มี ต้นไม้ไม่เปลี่ยน", () => {
    expect(S(finalTree(remove(base(), 99)))).toEqual(S(base()));
  });
});

describe("pseudocode listing", () => {
  it("บรรทัดสำคัญตรงกับเลข line ใน step", () => {
    expect(avlCode.avlInsert[0]).toMatch(/^Algorithm avlInsert/);
    expect(avlCode.avlRemove[0]).toMatch(/^Algorithm avlRemove/);
    const t = T([36, [27, [11]], [54, [42], [71, [63], [88]]]]);
    const rot = insert(t, 92).find((s) => s.explain.startsWith("หมุน"))!;
    expect(rot.code).toBe("avlInsert");
    expect(avlCode.avlInsert[rot.line]).toMatch(/rotate/i);
    const rr = remove(T([44, [17, null, [32]], [78, [50, [48], [62]], [88]]]), 44).find((s) => s.line === 2)!;
    expect(avlCode.avlRemove[rr.line]).toMatch(/successor/);
  });
});

describe("จำนวน node/leaf น้อยสุด (สไลด์หน้า 6-8, Hw03 ข้อ 1-2)", () => {
  it("N(h) = 1, 2, 4, 7, 12 และ L(h) = 1, 1, 2, 3, 5, 8, 13, 21", () => {
    expect([0, 1, 2, 3, 4].map(minNodes)).toEqual([1, 2, 4, 7, 12]);
    expect([0, 1, 2, 3, 4, 5, 6, 7].map(minLeaves)).toEqual([1, 1, 2, 3, 5, 8, 13, 21]);
  });
  it("ตรงกับต้นไม้ AVL ที่เล็กที่สุดที่สร้างจริง (ไม่ใช้สูตร)", () => {
    const fib = (h: number): N | null => (h < 0 ? null : h === 0 ? T([0]) : tree([0, shapeOf(fib(h - 1)), shapeOf(fib(h - 2))]));
    const shapeOf = (n: N | null): never | null => (n ? ([n.key, shapeOf(n.l), shapeOf(n.r)] as never) : null);
    const leaves = (n: N | null): number => (!n ? 0 : !n.l && !n.r ? 1 : leaves(n.l) + leaves(n.r));
    const count = (n: N | null): number => (n ? 1 + count(n.l) + count(n.r) : 0);
    for (let h = 0; h <= 9; h++) {
      expect(count(fib(h))).toBe(minNodes(h));
      expect(leaves(fib(h))).toBe(minLeaves(h));
    }
  });
});

describe("สุ่ม 300 ชุด: คุณสมบัติหลัง insert/remove ทุกครั้ง", () => {
  function rng(seed: number) {
    let s = seed;
    return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  }
  it("BST order, |BF| ≤ 1, h ที่เก็บตรงกับที่คำนวณใหม่, inorder = เซตที่เรียงแล้ว, step ไม่ว่าง", () => {
    for (let seed = 1; seed <= 300; seed++) {
      const r = rng(seed * 7919);
      let t: N | null = null;
      const set = new Set<number>();
      const tie = seed % 2 ? "single" : "double";
      const ops = 10 + Math.floor(r() * 30);
      for (let i = 0; i < ops; i++) {
        const k = Math.floor(r() * 40);
        const ins = set.size === 0 || r() < 0.6;
        const steps = ins ? insert(t, k) : remove(t, k, tie);
        expect(steps.length).toBeGreaterThan(0);
        t = finalTree(steps);
        if (ins) set.add(k); else set.delete(k);
        expect(isAvl(t), `seed ${seed} op ${i}`).toBe(true);
        expect(inorder(t)).toEqual([...set].sort((a, b) => a - b));
        // insert หมุนได้ไม่เกิน 1 ครั้ง
        if (ins) expect(rotations(steps).length).toBeLessThanOrEqual(1);
        for (const s of steps) expect(isAvl(s.state.root, { bf: false })).toBe(true);
      }
    }
  });
  it("build(keys) ได้ต้นไม้เดียวกับ insert ทีละตัว", () => {
    const keys = [10, 15, 9, 20, 14, 12, 7, 4, 8, 11, 18];
    let t: N | null = null;
    for (const k of keys) t = finalTree(insert(t, k));
    expect(S(build(keys))).toEqual(S(t));
  });
});
