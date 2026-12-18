import { describe, expect, it } from "vitest";
import { bBuild, bDelete, bInsert, bSearch, bShape, bValid, bFinal, bHeight, bInorder, bCountKeys, btreeCode, type BSpec, type Key } from "@/lib/algorithms/btree";
import { maxHeight, maxKeys, maxNodes, minKeys } from "@/lib/algorithms/btreeMath";
import { build, finalTree, insertTD, shape } from "@/lib/algorithms/tree234";
import { rng } from "@/lib/quiz/rng";

const L = (s: string): Key[] => s.split(" ");
const leaf = (s: string): BSpec => [L(s)];
const ins = (spec: BSpec | null, t: number, k: Key) => bFinal(bInsert(spec ? bBuild(spec) : null, t, k));
const del = (spec: BSpec | null, t: number, k: Key) => bFinal(bDelete(spec ? bBuild(spec) : null, t, k));
const sh = (r: ReturnType<typeof bFinal>) => bShape(r);

// สไลด์หน้า 5, 13-14: ต้นไม้ตัวอย่าง
const slide5: BSpec = [["M"], [["D", "H"], leaf("B C"), leaf("F G"), leaf("J K L")], [["Q", "U", "X"], leaf("N P"), leaf("R S"), leaf("V W"), leaf("Y Z")]];

describe("นิยามและการค้นหา (สไลด์หน้า 3-6, 13-15)", () => {
  it("ต้นไม้หน้า 5 เป็น B-tree ได้ทั้ง t=2 และ t=3", () => {
    expect(bValid(bBuild(slide5), 2)).toBe(true);
    expect(bValid(bBuild(slide5), 3)).toBe(true);
    expect(bValid(bBuild(slide5), 4)).toBe(false);
  });
  it("search U เจอใน node (Q U X) หลังลงจาก M", () => {
    const st = bSearch(bBuild(slide5), 2, "U");
    const last = st[st.length - 1];
    expect(last.vars.found).toBe(1);
    expect(last.code).toBe("search");
    expect(last.line).toBe(5);
  });
  it("search E ไม่เจอ: ลง M → (D H) → (F G) แล้วหยุดที่ใบ", () => {
    const st = bSearch(bBuild(slide5), 2, "E");
    const last = st[st.length - 1];
    expect(last.vars.found).toBe(0);
    expect(last.line).toBe(7);
    expect(last.vars.read).toBe(2);
  });
});

describe("insert ตามสไลด์หน้า 18-31", () => {
  it("split กลาง (t=4, หน้า 18-19): ใส่ key ที่ลงไปที่ y เต็ม", () => {
    const t = 4;
    const tree: BSpec = [["N", "W"], leaf("C"), leaf("P Q R S T U V"), leaf("X")];
    expect(sh(ins(tree, t, "PA"))).toEqual([["N", "S", "W"], leaf("C"), leaf("P PA Q R"), leaf("T U V"), leaf("X")]);
  });
  it("root เต็มถูก split ก่อน ความสูงเพิ่ม 1 (หน้า 21)", () => {
    const tree = leaf("P Q R S T U V");
    expect(sh(ins(tree, 4, "A"))).toEqual([["S"], leaf("A P Q R"), leaf("T U V")]);
  });
  const t3: BSpec = [["G", "M", "P", "X"], leaf("A C D E"), leaf("J K"), leaf("N O"), leaf("R S T U V"), leaf("Y Z")];
  it("ลำดับหน้า 28-31 (t=3): B, Q, L, F", () => {
    const b = ins(t3, 3, "B");
    expect(sh(b)).toEqual([["G", "M", "P", "X"], leaf("A B C D E"), leaf("J K"), leaf("N O"), leaf("R S T U V"), leaf("Y Z")]);
    const q = ins(sh(b), 3, "Q");
    expect(sh(q)).toEqual([["G", "M", "P", "T", "X"], leaf("A B C D E"), leaf("J K"), leaf("N O"), leaf("Q R S"), leaf("U V"), leaf("Y Z")]);
    const l = ins(sh(q), 3, "L");
    expect(sh(l)).toEqual([["P"], [["G", "M"], leaf("A B C D E"), leaf("J K L"), leaf("N O")], [["T", "X"], leaf("Q R S"), leaf("U V"), leaf("Y Z")]]);
    const f = ins(sh(l), 3, "F");
    expect(sh(f)).toEqual([["P"], [["C", "G", "M"], leaf("A B"), leaf("D E F"), leaf("J K L"), leaf("N O")], [["T", "X"], leaf("Q R S"), leaf("U V"), leaf("Y Z")]]);
  });
  it("Hw06 ข้อ 1 (t=2): ใส่ 1..10 ตามลำดับ", () => {
    let r: ReturnType<typeof bFinal> = null;
    for (let k = 1; k <= 10; k++) r = ins(bShape(r), 2, k);
    expect(bShape(r)).toEqual([[4], [[2], [[1]], [[3]]], [[6, 8], [[5]], [[7]], [[9, 10]]]]);
    expect(bHeight(r)).toBe(2);
  });
  it("Hw06 ข้อ 1 (t=2): ลำดับ 3,4,5,1,8,10,9,6,2,7 ความสูง 1 ต่ำกว่า", () => {
    let r: ReturnType<typeof bFinal> = null;
    for (const k of [3, 4, 5, 1, 8, 10, 9, 6, 2, 7]) r = ins(bShape(r), 2, k);
    expect(bShape(r)).toEqual([[4, 8], [[1, 2, 3]], [[5, 6, 7]], [[9, 10]]]);
    expect(bHeight(r)).toBe(1);
  });
  it("key ซ้ำไม่ถูกเพิ่ม (ของเรา)", () => {
    expect(sh(ins(slide5, 2, "M"))).toEqual(slide5);
  });
});

describe("delete ตามสไลด์หน้า 37-44 (t=3)", () => {
  it("1a: delete V ทำ transfer จากซ้าย", () => {
    const tree: BSpec = [["T", "X"], leaf("Q R S"), leaf("U V"), leaf("Y Z")];
    expect(sh(del(tree, 3, "V"))).toEqual([["S", "X"], leaf("Q R"), leaf("T U"), leaf("Y Z")]);
    const st = bDelete(bBuild(tree), 3, "V");
    expect(st.some((s) => s.vars.act === "transfer-left")).toBe(true);
  });
  it("1b: delete V ทำ fusion กับ sibling ซ้ายก่อน (pseudocode บรรทัด 35)", () => {
    const tree: BSpec = [["T", "X"], leaf("R S"), leaf("U V"), leaf("Y Z")];
    expect(sh(del(tree, 3, "V"))).toEqual([["X"], leaf("R S T U"), leaf("Y Z")]);
  });
  it("1b: ถ้าเป็นลูกคนแรกจึง fusion กับ sibling ขวา", () => {
    const tree: BSpec = [["T", "X"], leaf("R S"), leaf("U V"), leaf("Y Z")];
    expect(sh(del(tree, 3, "R"))).toEqual([["X"], leaf("S T U V"), leaf("Y Z")]);
  });
  const x: BSpec = [["E", "I"], leaf("A B C"), leaf("F G"), leaf("J K")];
  it("3a: delete E เอา predecessor C ขึ้นมาแทน", () => {
    expect(sh(del(x, 3, "E"))).toEqual([["C", "I"], leaf("A B"), leaf("F G"), leaf("J K")]);
  });
  it("3b: delete E เอา successor F ขึ้นมาแทน", () => {
    const tree: BSpec = [["E", "I"], leaf("A B"), leaf("F G H"), leaf("J K")];
    expect(sh(del(tree, 3, "E"))).toEqual([["F", "I"], leaf("A B"), leaf("G H"), leaf("J K")]);
  });
  it("3c: delete I รวม F G + I + J K", () => {
    expect(sh(del(x, 3, "I"))).toEqual([["E"], leaf("A B C"), leaf("F G J K")]);
  });
});

describe("เฉลย Hw06", () => {
  const q2: BSpec = [["E", "L", "P", "T", "X"], leaf("A C"), leaf("J K"), leaf("N O"), leaf("Q R S"), leaf("U V"), leaf("Y Z")];
  it("ข้อ 2: delete C, P, V ตามลำดับ", () => {
    const a = del(q2, 3, "C");
    expect(sh(a)).toEqual([["L", "P", "T", "X"], leaf("A E J K"), leaf("N O"), leaf("Q R S"), leaf("U V"), leaf("Y Z")]);
    const b = del(sh(a), 3, "P");
    expect(sh(b)).toEqual([["L", "Q", "T", "X"], leaf("A E J K"), leaf("N O"), leaf("R S"), leaf("U V"), leaf("Y Z")]);
    const c = del(sh(b), 3, "V");
    expect(sh(c)).toEqual([["L", "Q", "X"], leaf("A E J K"), leaf("N O"), leaf("R S T U"), leaf("Y Z")]);
  });
  const q3: BSpec = [["L"], [["C", "F", "I"], leaf("A B"), leaf("D E"), leaf("G H"), leaf("J K")], [["O", "R"], leaf("M N"), leaf("P Q"), leaf("S U")]];
  it("ข้อ 3ก: delete L ใช้ fusion ใน DEL-PRED แล้ว K ขึ้นเป็น root", () => {
    const a = del(q3, 3, "L");
    expect(sh(a)).toEqual([["K"], [["C", "F"], leaf("A B"), leaf("D E"), leaf("G H I J")], [["O", "R"], leaf("M N"), leaf("P Q"), leaf("S U")]]);
    const st = bDelete(bBuild(q3), 3, "L");
    expect(st.some((s) => s.code === "delPred")).toBe(true);
    expect(st.some((s) => s.code === "joinNodes")).toBe(true);
  });
  it("ข้อ 3ข: delete K จากผลของ 3ก รวม root แล้วความสูงลด 1", () => {
    const a = sh(del(q3, 3, "L"));
    const b = del(a, 3, "K");
    expect(sh(b)).toEqual([["C", "F", "J", "O", "R"], leaf("A B"), leaf("D E"), leaf("G H I"), leaf("M N"), leaf("P Q"), leaf("S U")]);
    expect(bHeight(b)).toBe(1);
  });
  it("ข้อ 4: delete Q: transfer L ลง I ขึ้น แล้ว fusion M N + O + P", () => {
    expect(sh(del(q3, 3, "Q"))).toEqual([["I"], [["C", "F"], leaf("A B"), leaf("D E"), leaf("G H")], [["L", "R"], leaf("J K"), leaf("M N O P"), leaf("S U")]]);
  });
});

describe("delete: กรณีขอบ", () => {
  it("key ที่ไม่มี: ต้นไม้ยังถูกต้อง และ step สุดท้ายบอกว่าไม่เจอ", () => {
    const st = bDelete(bBuild(slide5), 2, "E");
    expect(bValid(bFinal(st), 2)).toBe(true);
    expect(st[st.length - 1].vars.found).toBe(0);
  });
  it("ลบ key สุดท้าย ต้นไม้ว่าง", () => {
    expect(bFinal(bDelete(bBuild(leaf("A")), 2, "A"))).toBeNull();
  });
  it("ต้นไม้ว่าง", () => {
    expect(bFinal(bDelete(null, 2, "A"))).toBeNull();
  });
});

describe("listing ตรงกับ PDF", () => {
  it("จำนวนบรรทัดและบรรทัดสำคัญของ B-TREE-DEL-NONMIN", () => {
    expect(btreeCode.delNonmin.length).toBe(45);
    expect(btreeCode.delNonmin[0]).toContain("B-TREE-DEL-NONMIN(x, k)");
    expect(btreeCode.delNonmin[35]).toContain("(i > 1)");
    expect(btreeCode.delNonmin[40]).toContain("(i <= n[x])");
    expect(btreeCode.joinNodes.length).toBe(17);
    expect(btreeCode.delPred.length).toBe(19);
    expect(btreeCode.delSucc.length).toBe(19);
    expect(btreeCode.keyFromLeft.length).toBe(15);
    expect(btreeCode.keyFromRight.length).toBe(15);
    expect(btreeCode.keydel.length).toBe(4);
    expect(btreeCode.delete.length).toBe(7);
  });
});

describe("สูตรความสูงและจำนวน key (Hw05, สไลด์หน้า 7, 10-11)", () => {
  it("จำนวน key สูงสุดที่ height h = (2t)^(h+1) - 1", () => {
    expect(maxKeys(3, 1)).toBe(35);
    expect(maxKeys(500, 2)).toBe(999999999);
    expect(maxNodes(500, 2)).toBe(1 + 1000 + 1000000);
  });
  it("จำนวน key ต่ำสุดที่ height h = 2t^h - 1", () => {
    expect(minKeys(2, 2)).toBe(7);
    expect(minKeys(3, 0)).toBe(1);
  });
  it("Hw05 ข้อ 2: 1,000,000 key: 2-3-4 ได้ h=18, t=4 ได้ h=9", () => {
    expect(maxHeight(1_000_000, 2)).toBe(18);
    expect(maxHeight(1_000_000, 4)).toBe(9);
  });
  it("ความสูงจริงไม่เกิน h_max", () => {
    for (let seed = 1; seed <= 60; seed++) {
      const r = rng(seed), t = 2 + (seed % 3);
      let root: ReturnType<typeof bFinal> = null;
      const n = 5 + Math.floor(r() * 60);
      for (let i = 0; i < n; i++) root = ins(bShape(root), t, i + 1 + Math.floor(r() * 1000) * 100);
      expect(bHeight(root)).toBeLessThanOrEqual(maxHeight(bCountKeys(root), t));
    }
  });
});

describe("สุ่ม: โครงสร้างยังเป็น B-tree ทุกครั้ง", () => {
  for (const t of [2, 3, 4]) {
    it(`t=${t}: insert/delete สุ่ม 220 ชุด`, () => {
      for (let seed = 1; seed <= 220; seed++) {
        const r = rng(seed * 31 + t);
        const n = 1 + Math.floor(r() * 40);
        const keys = new Set<number>();
        while (keys.size < n) keys.add(1 + Math.floor(r() * 200));
        const order = [...keys];
        let root: ReturnType<typeof bFinal> = null;
        for (const k of order) {
          root = ins(bShape(root), t, k);
          expect(bValid(root, t), `insert ${k} seed ${seed}`).toBe(true);
        }
        expect(bInorder(root)).toEqual([...keys].sort((a, b) => a - b));
        const rest = new Set(keys);
        const del2 = [...order].sort(() => r() - 0.5);
        for (let i = 0; i < del2.length; i++) {
          const k = i % 7 === 6 ? 1000 + i : del2[i]; // บางครั้งลบ key ที่ไม่มี
          root = del(bShape(root), t, k);
          rest.delete(k);
          expect(bValid(root, t), `delete ${k} seed ${seed}`).toBe(true);
          expect(bInorder(root)).toEqual([...rest].sort((a, b) => a - b));
        }
      }
    });
  }
  it("t=2: insert เหมือน insertTD ของ 2-3-4 (220 ชุด)", () => {
    for (let seed = 1; seed <= 220; seed++) {
      const r = rng(seed * 7);
      const n = 1 + Math.floor(r() * 30);
      const keys = new Set<number>();
      while (keys.size < n) keys.add(1 + Math.floor(r() * 99));
      let a: ReturnType<typeof bFinal> = null;
      let b = null as ReturnType<typeof build>;
      for (const k of keys) { a = ins(bShape(a), 2, k); b = finalTree(insertTD(b, k)); }
      expect(bShape(a)).toEqual(shape(b));
    }
  });
});
