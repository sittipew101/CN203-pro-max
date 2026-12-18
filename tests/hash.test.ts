import { describe, expect, it } from "vitest";
import { avgProbes, chainBuild, designN, h2, hashOf, hashRun, isPrime, loadFor, openBuild, openSearch, probeIndex, type Cfg } from "@/lib/algorithms/hash";
import { rng } from "@/lib/quiz/rng";

const K = [18, 41, 22, 44, 59, 32, 31, 73]; // ตัวอย่างสไลด์หน้า 16, 22, 25, 28
const lin: Cfg = { method: "linear", N: 13 };
const quad: Cfg = { method: "quadratic", N: 13 };
const dbl: Cfg = { method: "double", N: 13, c: 7 };
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

describe("สไลด์หน้า 22: linear probing N=13", () => {
  const r = openBuild(lin, K);
  it("ลำดับช่องที่ลอง", () => expect(r.seqs).toEqual([[5], [2], [9], [5, 6], [7], [6, 7, 8], [5, 6, 7, 8, 9, 10], [8, 9, 10, 11]]));
  it("probe length และค่าเฉลี่ย 19/8", () => { expect(r.probes).toEqual([1, 1, 1, 2, 1, 3, 6, 4]); expect(sum(r.probes) / 8).toBe(2.375); });
  it("ตารางสุดท้าย", () => expect(r.table).toEqual([null, null, 41, null, null, 18, 44, 59, 32, 22, 31, 73, null]));
});
describe("สไลด์หน้า 25: quadratic probing N=13", () => {
  const r = openBuild(quad, K);
  it("ลำดับช่อง", () => expect(r.seqs).toEqual([[5], [2], [9], [5, 6], [7], [6, 7, 10], [5, 6, 9, 1], [8]]));
  it("probe length 14/8 = 1.75", () => { expect(r.probes).toEqual([1, 1, 1, 2, 1, 3, 4, 1]); expect(sum(r.probes) / 8).toBe(1.75); });
  it("ตารางสุดท้าย", () => expect(r.table).toEqual([null, 31, 41, null, null, 18, 44, 59, 73, 22, 32, null, null]));
});
describe("สไลด์หน้า 27-28: double hashing h2 = 7 - (k mod 7)", () => {
  const r = openBuild(dbl, K);
  it("ลำดับช่อง", () => expect(r.seqs).toEqual([[5], [2], [9], [5, 10], [7], [6], [5, 9, 0], [8]]));
  it("probe length 11/8 = 1.375", () => { expect(r.probes).toEqual([1, 1, 1, 2, 1, 1, 3, 1]); expect(sum(r.probes) / 8).toBe(1.375); });
  it("ตารางสุดท้าย", () => expect(r.table).toEqual([31, null, 41, null, null, 18, 32, 59, 73, 22, 44, null, null]));
  it("h2 อยู่ใน 1..c เสมอ (ไม่เป็น 0) ต่างจาก k mod 3 ใน Hw08 ข้อ 1", () => {
    for (let k = 0; k < 300; k++) { expect(h2(k, 7)).toBeGreaterThanOrEqual(1); expect(h2(k, 7)).toBeLessThanOrEqual(7); }
    expect([54, 69, 18].map((k) => k % 3)).toEqual([0, 0, 0]);
  });
});
describe("สไลด์หน้า 16: separate chaining h(k)=k mod 13", () => {
  it("ใส่ที่หัวรายการ", () => {
    const c = chainBuild(13, K);
    expect(c[5]).toEqual([31, 44, 18]);
    expect(c[2]).toEqual([41]); expect(c[6]).toEqual([32]); expect(c[7]).toEqual([59]); expect(c[8]).toEqual([73]); expect(c[9]).toEqual([22]);
    expect(c.filter((x) => x.length).length).toBe(6);
  });
});
describe("Hw07 ข้อ 2: N=4999, h(k)=k mod 4999, 72 keys", () => {
  const keys = Array.from({ length: 72 }, (_, i) => 5000 + 4999 * i);
  it("ข้อมูลตามโจทย์", () => { expect(keys[3]).toBe(19997); expect(keys[63]).toBe(319937); expect(keys[71]).toBe(359929); expect(isPrime(4999)).toBe(true); });
  it("linear: ตัวที่ n ใช้ n probe, เฉลี่ย 36.5, 319937 อยู่ช่อง 64", () => {
    const r = openBuild({ method: "linear", N: 4999 }, keys);
    expect(r.probes).toEqual(keys.map((_, i) => i + 1));
    expect(sum(r.probes) / 72).toBe(36.5);
    expect(r.table.indexOf(319937)).toBe(64);
  });
  it("quadratic: probe n ครั้งเช่นกัน, 319937 ช่อง 3970, 354930 ช่อง 4901, 359929 ช่อง 43", () => {
    const r = openBuild({ method: "quadratic", N: 4999 }, keys);
    expect(r.probes).toEqual(keys.map((_, i) => i + 1));
    expect(sum(r.probes) / 72).toBe(36.5);
    expect(r.table.indexOf(319937)).toBe(3970);
    expect(r.table.indexOf(354930)).toBe(4901);
    expect(r.table.indexOf(359929)).toBe(43);
    expect([14998, 9999].map((k) => r.table.indexOf(k))).toEqual([5, 2]);
  });
});
describe("Hw08 ข้อ 2: linear, N=17", () => {
  const keys = [4, 10, 12, 21, 30, 43, 44, 46, 28, 5];
  const r = openBuild({ method: "linear", N: 17 }, keys);
  it("h(k), probe length, ค่าเฉลี่ย 1.9", () => {
    expect(keys.map((k) => hashOf(k, 17))).toEqual([4, 10, 12, 4, 13, 9, 10, 12, 11, 5]);
    expect(r.probes).toEqual([1, 1, 1, 2, 1, 1, 2, 3, 5, 2]);
    expect(sum(r.probes) / 10).toBeCloseTo(1.9, 10);
  });
  it("ตาราง", () => expect(r.table).toEqual([null, null, null, null, 4, 21, 5, null, null, 43, 10, 44, 12, 30, 46, 28, null]));
  it("ข้อ ก: L ที่ unsuccessful = 5 คือ 2/3 และ successful ที่ L นั้น = 2, ขนาด N = 17", () => {
    expect(loadFor("linear", false, 5)).toBeCloseTo(2 / 3, 6);
    expect(avgProbes("linear", 2 / 3, true)).toBeCloseTo(2, 10);
    expect(designN(10, 2 / 3)).toBe(17);
  });
});
describe("หน้า 'How to design' และสไลด์หน้า 30-31", () => {
  it("ตัวอย่างออกแบบ: 8 key, quadratic, L ≤ 0.5 → N = 17 แต่ละตัว probe 1 ครั้ง", () => {
    expect(avgProbes("quadratic", 0.5, false)).toBe(2);
    expect(designN(8, 0.5)).toBe(17);
    const r = openBuild({ method: "quadratic", N: 17 }, [5, 28, 19, 15, 20, 33, 12, 17]);
    expect(r.probes).toEqual([1, 1, 1, 1, 1, 1, 1, 1]);
    expect(r.table).toEqual([17, null, 19, 20, null, 5, null, null, null, null, null, 28, 12, null, null, 15, 33]);
  });
  it("สูตรที่ L = 0.5 ตามหน้า 31", () => {
    expect(avgProbes("linear", 0.5, false)).toBe(2.5);
    expect(avgProbes("linear", 0.5, true)).toBe(1.5);
  });
  it("สูตรหน้า 30 ของ chaining, quadratic และ double", () => {
    expect(avgProbes("chaining", 0.5, false)).toBe(1.5);
    expect(avgProbes("chaining", 0.5, true)).toBe(1.25);
    expect(avgProbes("double", 0.5, true)).toBeCloseTo(2 * Math.log(2), 10);
    expect(avgProbes("quadratic", 0.5, true)).toBe(avgProbes("double", 0.5, true));
  });
  it("slide 6: N=100 ชน, N=101 ไม่ชน สำหรับ 200,205,...,595", () => {
    const keys = Array.from({ length: 80 }, (_, i) => 200 + 5 * i);
    const cnt = (N: number) => new Set(keys.map((k) => k % N)).size;
    expect(cnt(100)).toBe(20); // 20 ช่อง ช่องละ 4 key ชนกับอีกสามตัว
    expect(cnt(101)).toBe(80);
  });
});
describe("pseudocode เป็น step", () => {
  it("hashInsert: code/line ตาม listing หน้า 19 และ vars", () => {
    const s = hashRun(lin, [{ op: "insert", k: 18 }, { op: "insert", k: 44 }]);
    const last = s.at(-1)!;
    expect(last.code).toBe("hashInsert");
    expect(s.some((x) => x.line === 4 && x.vars.j === 5 && x.vars.key === 44)).toBe(true);
    expect(last.state.table[5]).toBe(18);
    expect(last.state.table[6]).toBe(44);
    expect(s.filter((x) => x.line === 5).length).toBe(2); // T[j] ← k ทำงานครั้งเดียวต่อ key
    expect(last.vars.probes).toBe(2);
  });
  it("hashSearch: เจอ, ไม่เจอ (นับช่องว่างที่เจอ) และ overflow", () => {
    const t = openBuild(lin, K).table;
    expect(openSearch(lin, t, 31)).toEqual({ index: 10, probes: 6 });
    expect(openSearch(lin, t, 5)).toEqual({ index: null, probes: 8 }); // 5 → ช่อง 5..11 มีของ ช่อง 12 ว่าง นับช่องว่างด้วย
  });
  it("ตารางเต็มแล้ว insert: error hash table overflow", () => {
    const keys = Array.from({ length: 5 }, (_, i) => i);
    const s = hashRun({ method: "linear", N: 5 }, [...keys, 99].map((k) => ({ op: "insert" as const, k })));
    expect(s.at(-1)!.vars.error).toBe("hash table overflow");
  });
});
describe("random 200 seed: insert แล้ว search เจอทุกตัวที่ช่องเดียวกัน", () => {
  for (const method of ["linear", "quadratic", "double"] as const) it(method, () => {
    for (let seed = 1; seed <= 200; seed++) {
      const r = rng(seed);
      const N = [11, 13, 17, 19, 23][Math.floor(r() * 5)];
      const cfg: Cfg = { method, N, c: [3, 5, 7][Math.floor(r() * 3)] };
      const n = 1 + Math.floor(r() * (N / 2));
      const keys: number[] = [];
      while (keys.length < n) { const k = Math.floor(r() * 200); if (!keys.includes(k)) keys.push(k); }
      const b = openBuild(cfg, keys);
      expect(b.table.filter((x) => x !== null).sort()).toEqual([...keys].sort());
      keys.forEach((k, x) => {
        const s = openSearch(cfg, b.table, k);
        expect(s.index).toBe(b.table.indexOf(k));
        // search ใช้ probe เท่ากับตอน insert (ไม่มี delete)
        expect(s.probes).toBe(b.probes[x]);
        expect(b.seqs[x].at(-1)).toBe(s.index);
        b.seqs[x].forEach((j, i) => expect(j).toBe(probeIndex(cfg, k, i)));
      });
      const miss = openSearch(cfg, b.table, 1000 + seed);
      expect(miss.index).toBeNull();
    }
  });
});

import { spread, wordBase27, wordSum } from "@/lib/algorithms/hash";
describe("ตัวอย่างหน้า 9-13: แปลงคำเป็นตัวเลข", () => {
  it("scheme 1: cats, was, tin, give, tend, moan, tick, bails รวมได้ 43 ทุกคำ", () => {
    for (const w of ["cats", "was", "tin", "give", "tend", "moan", "tick", "bails"]) expect(wordSum(w), w).toBe(43);
    expect(wordSum("zzzzzzzzzz")).toBe(260);
  });
  it("scheme 2: เลขฐาน 27 ไม่ชนกัน (สไลด์พิมพ์ h(cats) = 60,339 แต่คำนวณได้ 60,337)", () => {
    expect(wordBase27("cats")).toBe(3 * 27 ** 3 + 1 * 27 ** 2 + 20 * 27 + 19);
    expect(wordBase27("cats")).toBe(60337);
    const words = ["cats", "was", "tin", "give", "tend", "moan", "tick", "bails"];
    expect(new Set(words.map(wordBase27)).size).toBe(8);
  });
  it("load factor หน้า 11: 50,000 / 260 ≈ 192", () => expect(Math.round(50000 / 260)).toBe(192));
  it("27^10 ≈ 2.06 × 10^14 (สไลด์หน้า 13 พิมพ์ 205,000,000,000)", () => expect(27 ** 10).toBeCloseTo(2.0589e14, -10));
  it("spread: 200..595 step 5", () => {
    const keys = Array.from({ length: 80 }, (_, i) => 200 + 5 * i);
    expect(spread(keys, 100)).toMatchObject({ used: 20, worst: 4, colliding: 80 });
    expect(spread(keys, 101)).toMatchObject({ used: 80, worst: 1, colliding: 0 });
  });
});

describe("quadratic probing เข้าถึงช่องได้ไม่ครบ", () => {
  it("N เป็นจำนวนเฉพาะ i² mod N ได้ (N+1)/2 ค่า จึงต้อง L ≤ 0.5 ในตัวอย่างออกแบบ", () => {
    for (const N of [11, 13, 17, 19, 23]) expect(new Set(Array.from({ length: N }, (_, i) => (i * i) % N)).size).toBe((N + 1) / 2);
  });
});
