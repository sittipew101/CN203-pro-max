import { describe, expect, it } from "vitest";
import { buildMaxHeap, finalState, maxHeapify } from "@/lib/algorithms/heap";
import { findHeapViolation, heapPink, isCompareStep, parseHeapArgs, parseHeapInput, runHeap, stepKind } from "@/lib/algorithms/heapPlayer";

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

describe("runHeap / parseHeapArgs (ตัวเล่นครบ 5 ฟังก์ชัน)", () => {
  it("runHeap เรียกเอนจินตามชื่อฟังก์ชัน", () => {
    expect(finalState(runHeap("insert", [9, 7, 6, 2, 5], 10)).a).toEqual([10, 7, 9, 2, 5, 6]);
    expect(finalState(runHeap("heapSort", [4, 1, 3])).a).toEqual([1, 3, 4]);
    expect(finalState(runHeap("removeMax", [9, 7, 6, 2, 5, 1])).a).toEqual([7, 5, 6, 2, 1]);
    expect(finalState(runHeap("buildMaxHeap", [1, 2, 7, 14, 8, 16])).a).toEqual([16, 14, 7, 2, 8, 1]);
    expect(finalState(runHeap("maxHeapify", [1, 7, 6, 2, 5], 0)).a).toEqual([7, 5, 6, 2, 1]);
  });
  it("findHeapViolation(a, -1, n) ตรวจทั้งต้น", () => {
    expect(findHeapViolation([1, 4, 3], -1, 3)).toEqual({ node: 0, child: 1 });
    expect(findHeapViolation([9, 7, 6, 2, 5], -1, 5)).toBeNull();
  });
  it("insert: ต้องมีค่า key และ array ต้องเป็น heap อยู่แล้ว และไม่เกิน 14 ตัว", () => {
    expect(parseHeapArgs("insert", "9, 7, 6, 2, 5", "10")).toEqual({ ok: true, a: [9, 7, 6, 2, 5], arg: 10 });
    for (const [t, x] of [["9,7,6", ""], ["9,7,6", "x"], ["1,9", "5"], ["1,2,3,4,5,6,7,8,9,10,11,12,13,14,15", "5"], ["9,7,6", "1000"]] as const)
      expect(parseHeapArgs("insert", t, x).ok, `${t} | ${x}`).toBe(false);
  });
  it("removeMax: ต้องเป็น heap, buildMaxHeap/heapSort รับ array อะไรก็ได้", () => {
    expect(parseHeapArgs("removeMax", "1,9", "").ok).toBe(false);
    expect(parseHeapArgs("removeMax", "9,7,6", "").ok).toBe(true);
    expect(parseHeapArgs("buildMaxHeap", "1,2,3", "").ok).toBe(true);
    expect(parseHeapArgs("heapSort", "3,3,1", "").ok).toBe(true);
  });
  it("maxHeapify ผ่าน parseHeapArgs เหมือน parseHeapInput", () => {
    expect(parseHeapArgs("maxHeapify", "1,7,6,2,5", "0")).toEqual({ ok: true, a: [1, 7, 6, 2, 5], arg: 0 });
    expect(parseHeapArgs("maxHeapify", "1,2,3", "3").ok).toBe(false);
  });
  it("ผิดแบบ heap ได้ข้อมูลโหนดที่ผิดกลับมาให้ UI ชี้", () => {
    const r = parseHeapArgs("removeMax", "1,9", "");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.bad).toEqual([0, 1]);
  });
});

describe("stepKind", () => {
  const kinds = (fn: Parameters<typeof runHeap>[0], a: number[], arg?: number) => {
    const steps = runHeap(fn, a, arg);
    return steps.map((s, k) => `${s.code}:${s.line}:${stepKind(steps, k)}`);
  };
  it("maxHeapify: เทียบ / ไม่ได้เทียบ / สลับ / เรียกซ้ำ / หยุด", () => {
    const k = kinds("maxHeapify", [1, 7, 6, 2, 5], 0);
    expect(k[0]).toBe("maxHeapify:0:enter");
    expect(k).toContain("maxHeapify:5:compare");
    expect(k).toContain("maxHeapify:13:swap");
    expect(k).toContain("maxHeapify:14:call");
    expect(k.at(-1)).toBe("maxHeapify:11:stop");
    expect(kinds("maxHeapify", [1, 5], 0)).toContain("maxHeapify:9:skip");
  });
  it("insert: เทียบพ่อ แล้วเลื่อนพ่อลง (ไม่ใช่สลับ) และจบที่วาง key", () => {
    const k = kinds("insert", [9, 7, 6, 2, 5], 10);
    expect(k).toContain("insert:2:compare");
    expect(k).toContain("insert:4:shift");
    expect(k).not.toContain("insert:4:swap");
    expect(k.at(-1)).toBe("insert:7:stop");
  });
  it("heapSort: สลับ root กับท้าย (บรรทัด 3)", () => {
    expect(kinds("heapSort", [4, 1, 3])).toContain("heapSort:3:swap");
  });
  it("maxHeapify ที่ถูกเรียกซ้อนใน buildMaxHeap ไม่ใช่ 'enter' แต่เป็น 'call'", () => {
    expect(kinds("buildMaxHeap", [1, 2, 7, 14, 8, 16]).filter((x) => x === "maxHeapify:0:call").length).toBeGreaterThan(0);
  });
});

describe("สีตอนเทียบ (ภาพ 04)", () => {
  it("insert: ช่อง p เป็นตัวปัจจุบัน พ่อที่เอามาเทียบเป็นชมพู", () => {
    const s = runHeap("insert", [9, 7, 6, 2, 5], 10).find((x) => x.line === 2 && x.focus.length === 2)!;
    expect(heapPink("insert", s.focus as number[], s.vars)).toEqual([s.focus.find((f) => f !== s.vars.p)]);
  });
  it("maxHeapify: largest ที่ไม่ใช่ i เป็นชมพู i ไม่ใช่", () => {
    const s = runHeap("maxHeapify", [1, 7, 6, 2, 5], 0).find((x) => x.line === 13)!;
    expect(heapPink("maxHeapify", s.focus as number[], s.vars)).toEqual([s.vars.largest]);
    const l6 = runHeap("maxHeapify", [1, 7, 6, 2, 5], 0).find((x) => x.line === 6)!;
    expect(heapPink("maxHeapify", l6.focus as number[], l6.vars)).toEqual([l6.vars.largest]);
  });
});
