import { describe, expect, it } from "vitest";
import { exams, examTopics, averageShare } from "@/lib/exams";
import { topics } from "@/content/topics";
import { homework } from "@/content/homework";

describe("ข้อมูลข้อสอบ", () => {
  it("ชุดที่ครบ คะแนนรายข้อต้องบวกได้เท่าคะแนนเต็ม", () => {
    for (const e of exams.filter((x) => x.status === "complete"))
      expect(e.items.reduce((n, i) => n + i.points, 0), e.id).toBe(e.totalPoints);
  });
  it("ไม่มีข้อสอบซ้ำ และทุก topic รู้จัก", () => {
    expect(new Set(exams.map((e) => `${e.kind}-${e.academicYear}`)).size).toBe(exams.length);
    const known = new Set(examTopics.map((t) => t.id));
    for (const e of exams) {
      expect(new Set(e.items.map((i) => i.no)).size, e.id).toBe(e.items.length);
      for (const i of e.items) expect(known.has(i.topic)).toBe(true);
    }
  });
  it("ค่าเฉลี่ยสัดส่วนทุกเรื่องรวมกันได้ 100%", () => {
    for (const k of ["midterm", "final"] as const)
      expect(examTopics.reduce((n, t) => n + averageShare(k, t.id), 0)).toBeCloseTo(100);
  });
});

describe("หัวข้อบทเรียน", () => {
  it("section id ไม่ซ้ำ และการบ้านที่อ้างถึงมีอยู่จริง", () => {
    const ids = topics.flatMap((t) => t.sections.map((s) => s.id));
    expect(new Set(ids).size).toBe(ids.length);
    const hw = new Set(homework.map((h) => h.id));
    for (const t of topics) for (const h of t.homework) expect(hw.has(h)).toBe(true);
  });
});
