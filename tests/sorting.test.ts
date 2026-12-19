import { describe, expect, it } from "vitest";
import { bucketSort, countingSort, decisionBound, mergeBounds, mergeSort, partitionRun, quickBest, quickSort, radixSort, quickWorst, type Item } from "@/lib/algorithms/sorting";
import { rng } from "@/lib/quiz/rng";

const last = <T,>(a: T[]) => a[a.length - 1];
const final = (s: ReturnType<typeof mergeSort>) => last(s).state.rows[0].cells;

describe("mergesort (สไลด์หน้า 5-15)", () => {
  it("ตัวอย่างหน้า 6: 64 21 33 70 12 85 → 12 21 33 64 70 85", () => expect(final(mergeSort([64, 21, 33, 70, 12, 85]))).toEqual([12, 21, 33, 64, 70, 85]));
  it("ตัวอย่างหน้า 8-10: merge 24 45 63 85 กับ 17 31 50 54 ได้ 17 24 31 45 50 54 63 85", () => {
    const s = mergeSort([24, 45, 63, 85, 17, 31, 50, 54]);
    expect(final(s)).toEqual([17, 24, 31, 45, 50, 54, 63, 85]);
    // merge ชั้นบนสุดเทียบ 6 ครั้ง: ฝั่งขวาหมดก่อน 63 85 ที่เหลือไม่ต้องเทียบ
    const at = s.find((x) => x.code === "mergeSort" && x.line === 7 && x.depth === 0)!;
    expect((last(s).vars.cmp as number) - (at.vars.cmp as number)).toBe(6);
  });
  it("หน้า 12: 7 2 9 4 → 2 4 7 9", () => expect(final(mergeSort([7, 2, 9, 4]))).toEqual([2, 4, 7, 9]));
  it("Hw09 ข้อ 1: n = 8 เทียบน้อยสุด 12 มากสุด 17 (เฉลย) และตรงกับการลองทุก permutation", () => {
    expect(mergeBounds(8)).toEqual([12, 17]);
    let lo = Infinity, hi = 0;
    const perm = (a: number[], k: number) => { if (k === a.length) { const c = last(mergeSort(a)).vars.cmp as number; lo = Math.min(lo, c); hi = Math.max(hi, c); return; } for (let i = k; i < a.length; i++) { [a[k], a[i]] = [a[i], a[k]]; perm(a, k + 1); [a[k], a[i]] = [a[i], a[k]]; } };
    perm([1, 2, 3, 4, 5, 6, 7, 8], 0);
    expect([lo, hi]).toEqual([12, 17]);
  });
  it("Hw09 ข้อ 2: merge สอง array ขนาด k = 4 เทียบน้อยสุด k = 4 มากสุด 2k − 1 = 7 (merge ชั้นบนสุด)", () => {
    const top = (keys: number[]) => { const s = mergeSort(keys); const at = s.find((x) => x.code === "mergeSort" && x.line === 7 && x.depth === 0)!; return (last(s).vars.cmp as number) - (at.vars.cmp as number); };
    expect(top([1, 2, 3, 4, 5, 6, 7, 8])).toBe(4);
    expect(top([1, 3, 5, 7, 2, 4, 6, 8])).toBe(7);
  });
  it("ขอบเขต: ลำดับแปรผันตามขนาดที่ไม่ใช่ยกกำลังสอง", () => { expect(mergeBounds(1)).toEqual([0, 0]); expect(mergeBounds(2)).toEqual([1, 1]); expect(mergeBounds(3)).toEqual([2, 3]); });
  it("หน้า 15: ใช้ temp O(n) เสมอ: ผลต้องเป็น permutation เรียงแล้ว (random 200 seed)", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const r = rng(seed);
      const a = Array.from({ length: 1 + Math.floor(r() * 12) }, () => Math.floor(r() * 30));
      expect(final(mergeSort(a))).toEqual([...a].sort((x, y) => x - y));
    }
  });
  it("โค้ดสไลด์ใช้ A[p] < A[r] จึงไม่ stable: key เท่ากัน ตัวขวาออกก่อน (สไลด์หน้า 58 ว่า stable)", () => {
    const items = [{ k: 1, t: "a" }, { k: 1, t: "b" }];
    const s = mergeSort(items.map((x) => x.k), items.map((x) => x.t));
    expect(last(s).state.rows[0].tags).toEqual(["b", "a"]);
  });
});

describe("quicksort และ partition (สไลด์หน้า 28-58)", () => {
  it("หน้า 36-37: partition [2 8 7 1 3 5 6 4] → [2 1 3 4 7 5 6 8] คืน q = 3", () => {
    const p = partitionRun([2, 8, 7, 1, 3, 5, 6, 4]);
    expect(p.arr).toEqual([2, 1, 3, 4, 7, 5, 6, 8]);
    expect(p.q).toBe(3);
    expect(p.cmp).toBe(7);
  });
  it("หน้า 40: เรียงอยู่แล้ว 12 21 33 64 85 เป็น worst case เทียบ n(n−1)/2", () => {
    expect(last(quickSort([12, 21, 33, 64, 85])).vars.cmp).toBe(10);
    expect(quickWorst(5)).toBe(10);
  });
  it("worst และ best เท่ากับการลองทุก permutation ของ n ≤ 7", () => {
    for (let n = 1; n <= 7; n++) {
      let lo = Infinity, hi = 0;
      const perm = (a: number[], k: number) => { if (k === a.length) { const c = (last(quickSort(a)).vars.cmp as number) ?? 0; lo = Math.min(lo, c); hi = Math.max(hi, c); return; } for (let i = k; i < a.length; i++) { [a[k], a[i]] = [a[i], a[k]]; perm(a, k + 1); [a[k], a[i]] = [a[i], a[k]]; } };
      perm(Array.from({ length: n }, (_, i) => i), 0);
      expect(hi, `worst n=${n}`).toBe(quickWorst(n));
      expect(lo, `best n=${n}`).toBe(quickBest(n));
    }
  });
  it("random 200 seed: เรียงถูกและเป็น permutation, key ซ้ำก็ได้", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const r = rng(seed);
      const a = Array.from({ length: Math.floor(r() * 14) }, () => Math.floor(r() * 12));
      const s = quickSort(a);
      expect(s.length ? final(s) : []).toEqual([...a].sort((x, y) => x - y));
    }
  });
  it("quicksort ไม่ stable (สไลด์หน้า 58): มี input ที่ลำดับของ key เท่ากันสลับ", () => {
    const keys = [2, 2, 1];
    const s = quickSort(keys, ["a", "b", "c"]);
    expect(last(s).state.rows[0].tags).not.toEqual(["c", "a", "b"]);
  });
});

describe("counting sort (สไลด์หน้า 10-17)", () => {
  const A = [2, 5, 3, 0, 2, 3, 0, 3];
  const s = countingSort(A, 5);
  it("C นับ → สะสม → B ตรงกับหน้า 11-14", () => {
    const counted = s.find((x) => x.code === "countingSort" && x.line === 5)!; // เริ่มวนสะสม
    expect(counted.state.rows.find((r) => r.label === "C")!.cells).toEqual([2, 0, 2, 3, 0, 1]);
    const cum = s.find((x) => x.code === "countingSort" && x.line === 7)!;
    expect(cum.state.rows.find((r) => r.label === "C")!.cells).toEqual([2, 2, 4, 7, 7, 8]);
    expect(last(s).state.rows.find((r) => r.label === "B")!.cells).toEqual([0, 0, 2, 2, 3, 3, 3, 5]);
  });
  it("วนใส่ B จากท้าย A จึง stable (หน้า 15): ตัว 2 ตัวแรก (A[1]) อยู่ก่อนตัว 2 ตัวหลัง", () => {
    const t = countingSort([2, 2], 2, ["a", "b"]);
    expect(last(t).state.rows.find((r) => r.label === "B")!.tags).toEqual(["a", "b"]);
  });
  it("random 200 seed: เรียงถูกและ stable", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const r = rng(seed);
      const k = 1 + Math.floor(r() * 8);
      const keys = Array.from({ length: Math.floor(r() * 14) }, () => Math.floor(r() * (k + 1)));
      const tags = keys.map((_, i) => String(i));
      const out = last(countingSort(keys, k, tags)).state.rows.find((x) => x.label === "B")!;
      const exp = keys.map((x, i) => ({ x, i })).sort((a, b) => a.x - b.x || a.i - b.i);
      expect(out.cells).toEqual(exp.map((e) => e.x));
      expect(out.tags).toEqual(exp.map((e) => String(e.i)));
    }
  });
});

describe("radix sort (หน้า 18-20)", () => {
  it("ตัวอย่างหน้า 19: 329 657 457 839 436 720 355 ทีละหลัก", () => {
    const s = radixSort([329, 657, 457, 839, 436, 720, 355], 3, 10);
    const afterPass = (i: number) => s.find((x) => x.code === "radixSort" && x.line === 2 && x.vars.i === i)!.state.rows[0].cells;
    expect(afterPass(0)).toEqual([720, 355, 436, 657, 457, 329, 839]);
    expect(afterPass(1)).toEqual([720, 329, 436, 839, 355, 657, 457]);
    expect(afterPass(2)).toEqual([329, 355, 436, 457, 657, 720, 839]);
  });
  it("random 200 seed: เรียงถูกทุก base", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const r = rng(seed);
      const base = [2, 8, 10][Math.floor(r() * 3)];
      const d = 1 + Math.floor(r() * 4);
      const a = Array.from({ length: 1 + Math.floor(r() * 10) }, () => Math.floor(r() * base ** d));
      expect(last(radixSort(a, d, base)).state.rows[0].cells).toEqual([...a].sort((x, y) => x - y));
    }
  });
});

describe("bucket sort (หน้า 21-30)", () => {
  const items: Item[] = [{ k: 7, t: "d" }, { k: 1, t: "c" }, { k: 3, t: "a" }, { k: 7, t: "g" }, { k: 3, t: "b" }, { k: 7, t: "e" }];
  it("ตัวอย่างหน้า 22-29: ได้ 1c 3a 3b 7d 7g 7e (stable)", () => {
    const s = bucketSort(items, 10);
    const atFill = s.find((x) => x.code === "bucketSort" && x.line === 4)!;
    expect(atFill.state.buckets![1]).toEqual(["1,c"]);
    expect(atFill.state.buckets![3]).toEqual(["3,a", "3,b"]);
    expect(atFill.state.buckets![7]).toEqual(["7,d", "7,g", "7,e"]);
    expect(last(s).state.rows[0].cells.map((c, i) => `${c},${last(s).state.rows[0].tags![i]}`)).toEqual(["1,c", "3,a", "3,b", "7,d", "7,g", "7,e"]);
  });
});

describe("lower bound (หน้า 7-8)", () => {
  it("ceil(log2 n!)", () => { expect(decisionBound(3)).toBe(3); expect(decisionBound(4)).toBe(5); expect(decisionBound(1)).toBe(0); expect(decisionBound(10)).toBe(22); });
  it("ไม่มี comparison sort ใดเทียบน้อยกว่านี้ในกรณีเลวสุด (mergesort n ≤ 8 มากกว่าหรือเท่า)", () => {
    for (let n = 1; n <= 8; n++) expect(mergeBounds(n)[1]).toBeGreaterThanOrEqual(decisionBound(n));
  });
});

describe("ความสม่ำเสมอของ step และขอบเขต", () => {
  it("merge: ทุก step มีแถว temp ครบ และ bucket sort ไฮไลต์ bucket ของ key ตอนใส่", () => {
    const s = mergeSort([24, 45, 63, 85, 17, 31, 50, 54]);
    s.filter((x) => x.code === "merge").forEach((x) => expect(x.state.rows.length).toBe(2));
    const b = bucketSort([{ k: 7, t: "d" }, { k: 1, t: "c" }], 10);
    expect(b.find((x) => x.line === 3)!.state.bucket).toBe(7);
  });
  it("mergeBounds ตรงกับการลองทุก permutation สำหรับ n = 1..8", () => {
    for (let n = 1; n <= 8; n++) {
      let lo = Infinity, hi = 0;
      const perm = (a: number[], k: number) => { if (k === a.length) { const c = (last(mergeSort(a)).vars.cmp as number) ?? 0; lo = Math.min(lo, c); hi = Math.max(hi, c); return; } for (let i = k; i < a.length; i++) { [a[k], a[i]] = [a[i], a[k]]; perm(a, k + 1); [a[k], a[i]] = [a[i], a[k]]; } };
      perm(Array.from({ length: n }, (_, i) => i), 0);
      expect([lo, hi], `n=${n}`).toEqual(mergeBounds(n));
    }
  });
});

describe("bucket sort: ไฮไลต์ตอนดึงออกจาก bucket", () => {
  it("focus ของบรรทัด 5 คือช่องของ A ที่เพิ่งได้ค่า และเรียงต่อกันจาก 0", () => {
    const steps = bucketSort([{ k: 3, t: "a" }, { k: 0, t: "b" }, { k: 3, t: "c" }, { k: 1, t: "d" }] satisfies Item[], 4);
    const drains = steps.filter((s) => s.line === 5);
    const all = drains.flatMap((s) => s.focus as number[]);
    expect(all).toEqual([0, 1, 2, 3]);
    expect(drains.map((s) => (s.focus as number[]).length)).toEqual([1, 1, 2]);
  });
});
