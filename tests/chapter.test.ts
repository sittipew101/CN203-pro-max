import { describe, expect, it } from "vitest";
import { neighbors, nextUnfinished, sectionFromSlug, sectionSlug } from "@/lib/chapter";

describe("chapter routing", () => {
  it("slug ตัด prefix ของบทออก และแปลงกลับเป็น section เดิม (id ไม่เปลี่ยน)", () => {
    expect(sectionSlug("heap-1-3")).toBe("1-3");
    expect(sectionSlug("heap-1-10")).toBe("1-10");
    expect(sectionFromSlug("heap", "1-10")?.id).toBe("heap-1-10");
    expect(sectionFromSlug("heap", "9-9")).toBeUndefined();
    expect(sectionFromSlug("heap", "quiz")).toBeUndefined();
  });

  it("หัวข้อแรกไม่มีก่อนหน้า หัวข้อสุดท้ายไปควิซ", () => {
    expect(neighbors("heap", "1-1")).toEqual({ prev: null, next: { href: "/learn/heap/1-2", label: "1.2 Implementation of a heap" } });
    expect(neighbors("heap", "1-10").next).toEqual({ href: "/learn/heap/quiz", label: "ควิซท้ายบท" });
    expect(neighbors("heap", "1-10").prev?.href).toBe("/learn/heap/1-9");
  });

  it("เรียนต่อ: หัวข้อแรกที่ยังไม่จบตามลำดับ ครบแล้วไปควิซ", () => {
    const ids = ["heap-1-1", "heap-1-2", "heap-1-3"];
    expect(nextUnfinished("heap", ids, new Set())).toBe("/learn/heap/1-1");
    expect(nextUnfinished("heap", ids, new Set(["heap-1-1", "heap-1-3"]))).toBe("/learn/heap/1-2");
    expect(nextUnfinished("heap", ids, new Set(ids))).toBe("/learn/heap/quiz");
  });
});
