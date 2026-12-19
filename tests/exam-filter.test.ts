import { describe, expect, it } from "vitest";
import { exams, filterItems, flattenItems, totalPoints, yearsOf } from "@/lib/exams";

const all = flattenItems();
describe("กรองข้อสอบรายข้อ", () => {
  it("flatten ได้ครบทุกข้อและคะแนนรวมเท่าเดิม", () => {
    expect(all.length).toBe(exams.reduce((n, e) => n + e.items.length, 0));
    expect(totalPoints(all)).toBe(exams.flatMap((e) => e.items).reduce((n, i) => n + i.points, 0));
  });
  it("กรองตามเรื่อง ปี และชนิด", () => {
    const g = filterItems(all, { topics: ["graph"] });
    expect(g.length).toBe(49);
    expect(g.every((i) => i.topic === "graph")).toBe(true);
    expect(filterItems(all, { kind: "midterm" }).every((i) => i.kind === "midterm")).toBe(true);
    expect(filterItems(all, { years: [2558] }).every((i) => i.academicYear === 2558)).toBe(true);
    expect(filterItems(all, { topics: ["graph"], years: [2558], kind: "final" }).map((i) => i.no)).toEqual(["4ก", "4ข", "5ก", "5ข", "5ค", "6"]);
  });
  it("โหมดเฉพาะเรื่องที่พบในสไลด์ตัด Red-Black ออก", () => {
    expect(all.some((i) => i.topic === "red-black")).toBe(true);
    const s = filterItems(all, { onlyInSlides: true });
    expect(s.some((i) => i.topic === "red-black")).toBe(false);
    expect(s.length).toBe(all.filter((i) => i.topic !== "red-black").length);
    expect(filterItems(all, { onlyInSlides: true, topics: ["red-black"] })).toEqual([]);
  });
  it("เรียงตามปี (ใหม่ก่อน/เก่าก่อน) และตามคะแนน", () => {
    const d = filterItems(all, {}, "year-desc").map((i) => i.academicYear);
    expect([...d].sort((a, b) => b - a)).toEqual(d);
    const a = filterItems(all, {}, "year-asc").map((i) => i.academicYear);
    expect([...a].sort((x, y) => x - y)).toEqual(a);
    const p = filterItems(all, {}, "points-desc").map((i) => i.points);
    expect([...p].sort((x, y) => y - x)).toEqual(p);
  });
  it("ไม่แก้ array เดิม และ yearsOf เรียงใหม่ไปเก่า ไม่ซ้ำ", () => {
    const before = all.map((i) => i.examId + i.no).join();
    filterItems(all, {}, "points-desc");
    expect(all.map((i) => i.examId + i.no).join()).toBe(before);
    const y = yearsOf(all);
    expect(new Set(y).size).toBe(y.length);
    expect([...y].sort((a, b) => b - a)).toEqual(y);
  });
});
