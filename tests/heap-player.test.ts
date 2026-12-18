import { describe, expect, it } from "vitest";
import { buildMaxHeap, maxHeapify } from "@/lib/algorithms/heap";
import { findHeapViolation, isCompareStep, parseHeapInput } from "@/lib/algorithms/heapPlayer";

describe("step ที่ไม่มีลูก (บรรทัด 5 และ 9)", () => {
  it("ไม่มีลูกทั้งสองข้าง: บอกว่าไม่ได้เทียบ ไม่ไฮไลต์คู่เทียบ ตัวนับไม่เพิ่ม", () => {
    const steps = maxHeapify([1, 7, 6, 2, 5], 4); // index 4 เป็น leaf
    for (const line of [5, 9]) {
      const k = steps.findIndex((s) => s.line === line);
      expect(steps[k].explain).toContain("ไม่มีลูกฝั่งนี้ จึงไม่ได้เทียบ");
      expect(steps[k].focus).toEqual([4]);
      expect(steps[k].vars.comparisons).toBe(steps[k - 1].vars.comparisons);
      expect(isCompareStep(steps, k)).toBe(false);
    }
  });

  it("มีลูกซ้ายอย่างเดียว: บรรทัด 5 เทียบ บรรทัด 9 ไม่เทียบ", () => {
    const steps = maxHeapify([1, 5], 0);
    const l5 = steps.findIndex((s) => s.line === 5);
    const l9 = steps.findIndex((s) => s.line === 9);
    expect(isCompareStep(steps, l5)).toBe(true);
    expect(steps[l9].explain).toContain("ไม่มีลูกฝั่งนี้ จึงไม่ได้เทียบ");
    expect(isCompareStep(steps, l9)).toBe(false);
    expect(steps.at(-1)!.vars.comparisons).toBe(1);
  });

  it("บรรทัดสลับ (13) ไม่นับเป็นจังหวะเทียบ", () => {
    const steps = maxHeapify([1, 7, 6, 2, 5], 0);
    const k = steps.findIndex((s) => s.line === 13);
    expect(isCompareStep(steps, k)).toBe(false);
  });
});

describe("จุดจบ", () => {
  it("step สุดท้ายคือบรรทัด 11 และบอกว่าหยุดเพราะ largest == i", () => {
    for (const [a, i] of [[[1, 7, 6, 2, 5], 0], [[9, 1], 1], [[1, 14, 10, 8, 7, 9, 3, 2, 4], 0]] as const) {
      const last = maxHeapify([...a], i).at(-1)!;
      expect(last.line).toBe(11);
      expect(last.vars.largest).toBe(last.vars.i);
      expect(last.explain).toContain("largest == i");
    }
  });
  it("leaf ไม่มีลูก ต้องไม่บอกว่า 'ไม่เล็กกว่าลูก'", () => {
    const last = maxHeapify([1, 7, 6, 2, 5], 4).at(-1)!;
    expect(last.explain).toContain("ไม่มีลูก");
    expect(last.explain).not.toContain("ไม่เล็กกว่าลูก");
  });
});

describe("findHeapViolation", () => {
  it("i เล็กกว่าลูกได้ เพราะ maxHeapify มีไว้แก้ตัวนี้", () => {
    expect(findHeapViolation([1, 7, 6, 2, 5], 0, 5)).toBeNull();
  });
  it("ไม่สนข้อผิดนอก subtree ของ i", () => {
    expect(findHeapViolation([1, 2, 3, 0, 0, 9, 8], 1, 7)).toBeNull();
  });
  it("เจอข้อผิดลึกลงไปและชี้ลูกตัวที่ใหญ่กว่าเมื่อทั้งคู่ผิด", () => {
    // index 1 (=2) เล็กกว่าลูกทั้ง index 3 (=5) และ 4 (=9)
    expect(findHeapViolation([20, 2, 15, 5, 9], 0, 5)).toEqual({ node: 1, child: 4 });
  });
  it("เคารพ n: ลูกที่อยู่นอก heap ไม่นับ", () => {
    expect(findHeapViolation([9, 1, 8, 100], 0, 3)).toBeNull();
  });
  it("ผลของ buildMaxHeap ไม่มีข้อผิดที่ node ไหน", () => {
    const a = buildMaxHeap([4, 1, 3, 2, 16, 9, 10, 14, 8, 7]).at(-1)!.state.a;
    for (let i = 0; i < a.length; i++) expect(findHeapViolation(a, i, a.length)).toBeNull();
  });
});

describe("parseHeapInput", () => {
  it("รับตัวเลขคั่นด้วยคอมมาหรือเว้นวรรค", () => {
    expect(parseHeapInput("1, 7 6,2  5", "0")).toEqual({ ok: true, a: [1, 7, 6, 2, 5], i: 0 });
  });
  it.each([
    ["", "0"],
    ["1,x,3", "0"],
    ["1.5,2", "0"],
    ["1,2,3", "3"],
    ["1,2,3", "-1"],
    ["1,2,3", ""],
    ["1,2,3", "0.5"],
    ["1000,2", "0"],
    ["-100,2", "0"],
    ["1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16", "0"],
  ])("ปฏิเสธ %j (i=%j)", (text, i) => {
    const r = parseHeapInput(text, i);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.length).toBeGreaterThan(0);
  });
  it("รับได้พอดี 15 ตัว", () => {
    expect(parseHeapInput("1,2,3,4,5,6,7,8,9,10,11,12,13,14,15", "14").ok).toBe(true);
  });
});
