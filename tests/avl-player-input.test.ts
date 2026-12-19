import { describe, expect, it } from "vitest";
import { build, levelOrder, shape, tree } from "@/lib/algorithms/avl";
import { presets } from "@/components/player/AvlPlayer";

describe("ช่องกรอกของตัวเล่น AVL แสดงค่าที่เล่นอยู่", () => {
  it("ทุกตัวอย่าง: key ตามชั้นที่ใส่ในช่อง สร้างกลับได้ต้นไม้รูปเดิม", () => {
    for (const p of presets) expect(shape(build(levelOrder(p.tree))), p.label).toEqual(shape(tree(p.tree)));
  });
});
