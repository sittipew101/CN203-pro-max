import { describe, expect, it } from "vitest";
import { levelsText, parseLevels } from "@/lib/algorithms/levels";
import { presets as presets234 } from "@/components/player/Tree234Player";
import { presetsB } from "@/components/player/BTreePlayer";

const num = (s: string) => Number(s);
const up = (s: string) => (/^-?\d+$/.test(s) ? Number(s) : s.toUpperCase());

describe("ต้นไม้หลายทางเขียนเป็นชั้น (ช่องกรอกของ 2-3-4 และ B-tree)", () => {
  it("เขียนเป็นข้อความแล้วอ่านกลับได้ต้นไม้เดิมทุกตัวอย่าง", () => {
    for (const p of presets234) if (p.tree) expect(parseLevels(levelsText(p.tree), num), p.label).toEqual({ ok: true, spec: p.tree });
    for (const p of presetsB) if (p.tree) expect(parseLevels(levelsText(p.tree), up), p.label).toEqual({ ok: true, spec: p.tree });
  });
  it("รูปแบบ: ชั้นคั่นด้วย | node คั่นด้วยจุลภาค key คั่นด้วยเว้นวรรค", () => {
    expect(levelsText([[15, 24], [[12]], [[18]], [[32, 35]]])).toBe("15 24 | 12, 18, 32 35");
  });
  it("จำนวนลูกไม่ตรงกับจำนวน key", () => {
    expect(parseLevels("15 24 | 12, 18", num).ok).toBe(false);
    expect(parseLevels("15 | 12, 18, 32", num).ok).toBe(false);
  });
  it("ชั้นบนสุดต้องมี node เดียว และ node ห้ามว่าง", () => {
    expect(parseLevels("1, 3 | 0, 2, 4", num).ok).toBe(false);
    expect(parseLevels("5 | , 7", num).ok).toBe(false);
  });
  it("key ต้องเรียงจากน้อยไปมากเมื่ออ่านแบบ inorder", () => {
    expect(parseLevels("15 | 18, 12", num).ok).toBe(false);
    expect(parseLevels("24 15 | 12, 18, 32", num).ok).toBe(false);
    expect(parseLevels("15 | 12, 18", num).ok).toBe(true);
  });
});
