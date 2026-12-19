import { describe, expect, it } from "vitest";
import { sortedCode, sortedInsert } from "@/lib/algorithms/sortedPQ";

const end = (a: number[], x: number) => sortedInsert(a, x).at(-1)!;

describe("sorted array insert (สไลด์หน้า 42)", () => {
  it("listing ตรงสไลด์: บรรทัด 8 เทียบ บรรทัด 9 เลื่อน บรรทัด 12 วาง", () => {
    expect(sortedCode[8]).toContain("item[j].compareTo(newItem) > 0");
    expect(sortedCode[9]).toContain("item[j+1] = item[j];");
    expect(sortedCode[12]).toContain("item[j+1] = newItem;");
  });

  it("ใส่ 4 ลง [1,3,5,8] เลื่อน 8 กับ 5 เทียบ 3 ครั้ง", () => {
    const s = end([1, 3, 5, 8], 4);
    expect(s.state.a.slice(0, s.state.n)).toEqual([1, 3, 4, 5, 8]);
    expect(s.vars.comparisons).toBe(3);
    expect(s.vars.shifts).toBe(2);
  });

  it("กรณีแย่สุด: ค่าน้อยสุดต้องเลื่อนทุกตัว", () => {
    const s = end([1, 3, 5, 8], 0);
    expect(s.state.a.slice(0, s.state.n)).toEqual([0, 1, 3, 5, 8]);
    expect(s.vars.comparisons).toBe(4);
    expect(s.vars.shifts).toBe(4);
  });

  it("ค่ามากสุดไม่ต้องเลื่อน เทียบครั้งเดียว", () => {
    const s = end([1, 3], 9);
    expect(s.vars.shifts).toBe(0);
    expect(s.vars.comparisons).toBe(1);
  });

  it("ว่าง: ลงที่ index 0 ผ่านบรรทัด 4 ไม่เทียบ", () => {
    const steps = sortedInsert([], 7);
    expect(steps.some((s) => s.line === 4)).toBe(true);
    expect(steps.at(-1)!.state.a.slice(0, 1)).toEqual([7]);
    expect(steps.at(-1)!.vars.comparisons).toBe(0);
  });

  it("ค่าเท่ากันไม่เลื่อน (compareTo > 0 เป็นเท็จ)", () => {
    expect(end([2, 5], 5).vars.shifts).toBe(0);
  });

  it("สุ่ม 200 ชุด ผลเรียงและจำนวนเลื่อน = จำนวนตัวที่มากกว่า", () => {
    let seed = 7;
    const r = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
    for (let t = 0; t < 200; t++) {
      const a = Array.from({ length: Math.floor(r() * 10) }, () => Math.floor(r() * 50)).sort((p, q) => p - q);
      const x = Math.floor(r() * 50);
      const s = end(a, x);
      expect(s.state.a.slice(0, s.state.n)).toEqual([...a, x].sort((p, q) => p - q));
      expect(s.vars.shifts).toBe(a.filter((v) => v > x).length);
    }
  });
});
