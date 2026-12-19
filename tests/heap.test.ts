import { describe, expect, it } from "vitest";
import { buildMaxHeap, finalState, heapCode, heapSort, insert, isMaxHeap, maxHeapify, removeMax } from "@/lib/algorithms/heap";
import type { HeapState } from "@/lib/algorithms/heap";
import type { Step } from "@/lib/algorithms/step";

// state ที่ loop บรรทัด `line` ของ `code` ถูกตรวจซ้ำ หลังเรียกฟังก์ชันย่อยในรอบก่อนจบ
const afterEachRound = (steps: Step<HeapState>[], code: string, line: number) =>
  steps.filter((s) => s.code === code && s.line === line).slice(1).map((s) => s.state.a);

// random แบบกำหนด seed ให้เทสต์ซ้ำได้
function randomArrays(count: number) {
  let seed = 203;
  const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  return Array.from({ length: count }, () => Array.from({ length: Math.floor(next() * 21) }, () => Math.floor(next() * 10)));
}

describe("maxHeapify (สไลด์หน้า 15-16)", () => {
  it("ตัวอย่างในสไลด์: 1 จมลงไปจนเป็น max-heap", () => {
    const steps = maxHeapify([1, 7, 6, 2, 5], 0);
    expect(finalState(steps).a).toEqual([7, 5, 6, 2, 1]);
    const last = steps.at(-1)!;
    expect(last.vars.calls).toBe(3);
    expect(last.vars.comparisons).toBe(4);
  });

  it("บรรทัดตรงกับ listing ในสไลด์ มีบรรทัด swap และเรียกซ้ำ", () => {
    const steps = maxHeapify([1, 7, 6, 2, 5], 0);
    const lines = steps.filter((s) => s.code === "maxHeapify").map((s) => s.line);
    expect(heapCode.maxHeapify[13].trim()).toBe("swap(A[i], A[largest]);");
    expect(heapCode.maxHeapify[14].trim()).toBe("maxHeapify(A, largest);");
    expect(lines).toContain(13);
    expect(lines).toContain(14);
    for (const s of steps) expect(heapCode[s.code as keyof typeof heapCode][s.line]).toBeDefined();
  });

  it("ไม่แก้ array ของผู้เรียก และทุก step มี state ของตัวเอง", () => {
    const input = [1, 7, 6, 2, 5];
    const steps = maxHeapify(input, 0);
    expect(input).toEqual([1, 7, 6, 2, 5]);
    expect(new Set(steps.map((s) => s.state.a)).size).toBe(steps.length);
  });

  it("เคารพ n: ไม่แตะส่วนท้ายที่อยู่นอก heap", () => {
    const steps = maxHeapify([1, 9, 8, 100], 0, 3);
    expect(finalState(steps).a).toEqual([9, 1, 8, 100]);
  });

  it("ค่าที่เท่ากันไม่ถูกสลับ เพราะใช้ > แบบเข้ม", () => {
    expect(finalState(maxHeapify([5, 5, 5], 0)).a).toEqual([5, 5, 5]);
  });
});

describe("isMaxHeap", () => {
  it("ตรวจ heap-order ได้", () => {
    expect(isMaxHeap([16, 14, 10, 8, 7, 9, 3, 2, 4, 1])).toBe(true);
    expect(isMaxHeap([1, 4, 3])).toBe(false);
    expect(isMaxHeap([])).toBe(true);
    expect(isMaxHeap([1, 9, 8, 100], 1)).toBe(true);
  });
});

describe("buildMaxHeap (สไลด์หน้า 22-23)", () => {
  it("Hw02 ข้อ 1 / Midterm 2/2560 ข้อ 1: ค่า A หลังจบแต่ละรอบของ i", () => {
    expect(afterEachRound(buildMaxHeap([4, 1, 3, 2, 16, 9, 10, 14, 8, 7]), "buildMaxHeap", 1)).toEqual([
      [4, 1, 3, 2, 16, 9, 10, 14, 8, 7],
      [4, 1, 3, 14, 16, 9, 10, 2, 8, 7],
      [4, 1, 10, 14, 16, 9, 3, 2, 8, 7],
      [4, 16, 10, 14, 7, 9, 3, 2, 8, 1],
      [16, 14, 10, 8, 7, 9, 3, 2, 4, 1],
    ]);
  });

  it("สไลด์หน้า 23: [1,2,7,14,8,16]", () => {
    expect(afterEachRound(buildMaxHeap([1, 2, 7, 14, 8, 16]), "buildMaxHeap", 1)).toEqual([
      [1, 2, 16, 14, 8, 7],
      [1, 14, 16, 2, 8, 7],
      [16, 14, 7, 2, 8, 1],
    ]);
  });

  it("Midterm 2/2565 ข้อ 2: ผลลัพธ์ จำนวนการเปรียบเทียบ และจำนวนครั้งที่เรียก maxHeapify", () => {
    const steps = buildMaxHeap([6, 3, 5, 4, 18, 11, 12, 16, 10, 9]);
    expect(finalState(steps).a).toEqual([18, 16, 12, 10, 9, 11, 5, 4, 6, 3]);
    expect(steps.at(-1)!.vars.comparisons).toBe(14);
    expect(steps.at(-1)!.vars.calls).toBe(12);
  });

  it("array ว่างหรือมีตัวเดียว ไม่ต้องเรียก maxHeapify", () => {
    for (const a of [[], [5]]) {
      const steps = buildMaxHeap(a);
      expect(finalState(steps).a).toEqual(a);
      expect(steps.at(-1)!.vars.calls).toBe(0);
    }
  });

  it("array สุ่ม 200 ชุด ได้ max-heap ทุกชุด", () => {
    for (const a of randomArrays(200)) expect(isMaxHeap(finalState(buildMaxHeap(a)).a), String(a)).toBe(true);
  });
});

describe("insert (สไลด์หน้า 9-12)", () => {
  it("ตัวอย่างในสไลด์: insert(10)", () => {
    expect(finalState(insert([9, 7, 6, 2, 5], 10)).a).toEqual([10, 7, 9, 2, 5, 6]);
  });

  it("เลื่อนพ่อลงมาแทนการ swap และวาง i ครั้งเดียวตอนจบ", () => {
    const steps = insert([9, 7, 6, 2, 5], 10);
    expect(steps.filter((s) => s.line === 4)).toHaveLength(2);
    expect(steps.filter((s) => s.line === 7)).toHaveLength(1);
  });

  it("Hw02 ข้อ 2: insert ทีละตัวได้ heap คนละแบบกับ buildMaxHeap", () => {
    let heap: number[] = [];
    for (const x of [1, 2, 3]) heap = finalState(insert(heap, x)).a;
    expect(heap).toEqual([3, 1, 2]);
    expect(finalState(buildMaxHeap([1, 2, 3])).a).toEqual([3, 2, 1]);
  });

  it("Hw01 ข้อ 6: x ที่ insert เข้ามาเป็นตัวสุดท้ายได้คือ 11, 13, 18", () => {
    const H = [20, 18, 19, 10, 13, 15, 1, 5, 9, 8, 11];
    const possible: number[] = [];
    // x ต้องอยู่บนทางจาก node สุดท้ายขึ้นไป root ถอย insert กลับโดยเลื่อนค่าบนทางขึ้นไปหนึ่งชั้น
    const path = [10];
    while (path.at(-1)! > 0) path.push((path.at(-1)! - 1) >> 1);
    path.forEach((at, k) => {
      const prev = [...H];
      for (let j = k; j > 0; j--) prev[path[j]] = H[path[j - 1]];
      prev.pop();
      const x = H[at];
      expect(finalState(insert(prev, x)).a).toEqual(H);
      if (isMaxHeap(prev)) possible.push(x);
    });
    expect(possible.sort((p, q) => p - q)).toEqual([11, 13, 18]);
  });
});

describe("removeMax (สไลด์หน้า 13-17)", () => {
  it("ตัวอย่างในสไลด์", () => {
    const steps = removeMax([9, 7, 6, 2, 5, 1]);
    expect(finalState(steps).a).toEqual([7, 5, 6, 2, 1]);
    expect(steps.at(-1)!.vars.max).toBe(9);
  });

  it("Hw02 ข้อ 1ข: removeMax ต่อจาก buildMaxHeap", () => {
    expect(finalState(removeMax([16, 14, 10, 8, 7, 9, 3, 2, 4, 1])).a).toEqual([14, 8, 10, 4, 7, 9, 3, 2, 1]);
  });

  it("Hw01 ข้อ 7: x ที่ทำให้ผลตรงตามโจทย์คือ 8 ถึง 14", () => {
    const ok: number[] = [];
    for (let x = 0; x <= 14; x++) {
      const after = finalState(removeMax([26, 25, 18, 12, 21, 14, 11, 1, 2, 8, 7, x])).a;
      if (JSON.stringify(after) === JSON.stringify([25, 21, 18, 12, x, 14, 11, 1, 2, 8, 7])) ok.push(x);
    }
    expect(ok).toEqual([8, 9, 10, 11, 12, 13, 14]);
  });

  it("heap ว่างจบที่บรรทัด error ไม่ throw และ heap ตัวเดียวเหลือว่าง", () => {
    const empty = removeMax([]);
    expect(heapCode.removeMax[empty.at(-1)!.line]).toContain('error("heap is empty")');
    const one = removeMax([5]);
    expect(finalState(one).a).toEqual([]);
    expect(one.at(-1)!.vars.max).toBe(5);
  });
});

describe("heapSort (สไลด์หน้า 24-26)", () => {
  it("สไลด์หน้า 24-25: A หลัง maxHeapify(A, 0) แต่ละรอบ", () => {
    const steps = heapSort([1, 2, 7, 14, 8, 16]);
    expect(afterEachRound(steps, "heapSort", 2)).toEqual([
      [14, 8, 7, 2, 1, 16],
      [8, 2, 7, 1, 14, 16],
      [7, 2, 1, 8, 14, 16],
      [2, 1, 7, 8, 14, 16],
      [1, 2, 7, 8, 14, 16],
    ]);
    expect(finalState(steps).n).toBe(1);
  });

  it("array สุ่ม 200 ชุดที่มีค่าซ้ำ เรียงถูกทุกชุด", () => {
    for (const a of randomArrays(200)) expect(finalState(heapSort(a)).a, String(a)).toEqual([...a].sort((x, y) => x - y));
  });

  it("array ว่างหรือตัวเดียวไม่พัง", () => {
    expect(finalState(heapSort([])).a).toEqual([]);
    expect(finalState(heapSort([3])).a).toEqual([3]);
  });
});

describe("ข้อตกลงของ step ที่ตัวเล่นใช้", () => {
  it("focus ชี้แค่ node ที่อยู่ใน heap (index < n)", () => {
    const runs = [
      ...randomArrays(50).flatMap((a) => [heapSort(a), buildMaxHeap(a), removeMax(finalState(buildMaxHeap(a)).a)]),
      insert([9, 7, 6, 2, 5], 10),
      removeMax([5]),
    ];
    for (const steps of runs)
      for (const s of steps) for (const f of s.focus) expect(f, `${s.code}:${s.line}`).toBeLessThan(s.state.n);
  });

  it("isMaxHeap ไม่ยอมรับช่องว่าง (NaN) ระหว่าง insert", () => {
    expect(isMaxHeap([9, 7, 6, 2, 5, NaN])).toBe(false);
  });
});

describe("แก้ตามรีวิว", () => {
  it("removeMax([5]) บอกว่า heap ว่าง ไม่พูดถึงการย้ายหรือจมลง", () => {
    const steps = removeMax([5]);
    for (const line of [4, 5]) {
      const s = steps.find((x) => x.code === "removeMax" && x.line === line)!;
      expect(s.explain).toContain("ว่าง");
      expect(s.explain).not.toMatch(/ย้าย|จมลง/);
    }
  });

  it("heapSort([]) จบโดยไม่พูดว่าเหลือตัวเดียว", () => {
    const last = heapSort([]).at(-1)!;
    expect(last.explain).toContain("ว่าง");
    expect(last.explain).not.toContain("ตัวเดียว");
  });

  it("ข้อความอธิบายไม่มี undefined หรือ NaN หลุดออกมา", () => {
    const runs = [...randomArrays(50).flatMap((a) => [heapSort(a), removeMax(finalState(buildMaxHeap(a)).a)]), insert([], 4), removeMax([5])];
    for (const steps of runs) for (const s of steps) expect(s.explain).not.toMatch(/undefined|NaN/);
  });

  it("maxHeapify ไม่รับ n ที่เกินความยาว array", () => {
    expect(() => maxHeapify([1], 0, 5)).toThrow(RangeError);
  });

  it("insert ค่าที่เท่ากับพ่อ หยุดทันที ไม่เลื่อนพ่อลง", () => {
    const steps = insert([5], 5);
    expect(finalState(steps).a).toEqual([5, 5]);
    expect(steps.filter((s) => s.line === 4)).toHaveLength(0);
    expect(steps.at(-1)!.vars.comparisons).toBe(1);
  });

  it("depth บอกชั้นของการเรียกซ้อน", () => {
    const headers = (steps: Step<HeapState>[]) => steps.filter((s) => s.code === "maxHeapify" && s.line === 0).map((s) => s.depth);
    expect(headers(maxHeapify([1, 7, 6, 2, 5], 0))).toEqual([0, 1, 2]);
    const build = buildMaxHeap([4, 1, 3, 14]);
    expect(build.filter((s) => s.code === "buildMaxHeap").every((s) => s.depth === 0)).toBe(true);
    expect(headers(build)).toEqual([1, 2, 1, 2]);
    const sort = heapSort([1, 2, 7]);
    expect(sort.filter((s) => s.code === "heapSort").every((s) => s.depth === 0)).toBe(true);
    expect(sort.filter((s) => s.code === "buildMaxHeap").every((s) => s.depth === 1)).toBe(true);
    expect(removeMax([9, 7, 6]).filter((s) => s.code === "removeMax").every((s) => s.depth === 0)).toBe(true);
  });
});

describe("heapSort สไลด์หน้า 22-25", () => {
  it("[1,2,7,14,8,16]: build ได้ 16 14 7 2 8 1 แล้วเรียงทีละรอบตามภาพสไลด์", () => {
    const steps = heapSort([1, 2, 7, 14, 8, 16]);
    expect(afterEachRound(steps, "heapSort", 2)).toEqual([
      [14, 8, 7, 2, 1, 16],
      [8, 2, 7, 1, 14, 16],
      [7, 2, 1, 8, 14, 16],
      [2, 1, 7, 8, 14, 16],
      [1, 2, 7, 8, 14, 16],
    ]);
    expect(steps.find((s) => s.code === "heapSort" && s.line === 2)!.state.a).toEqual([16, 14, 7, 2, 8, 1]);
  });
});
