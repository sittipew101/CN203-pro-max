import { describe, expect, it } from "vitest";
import { cleanName, confirmMatches, nameLength, safeNext } from "@/lib/account";

describe("ชื่อในเว็บ", () => {
  it("ตัดช่องว่างหัวท้าย", () => {
    expect(cleanName("  ภู ")).toEqual({ ok: true, name: "ภู" });
  });
  it("ว่างหรือมีแต่ช่องว่างไม่ได้", () => {
    expect(cleanName("   ").ok).toBe(false);
    expect(cleanName("").ok).toBe(false);
  });
  it("ยาวได้ 20 ตัว นับแบบเดียวกับ char_length ของ Postgres", () => {
    expect(cleanName("ก".repeat(20)).ok).toBe(true);
    expect(cleanName("ก".repeat(21)).ok).toBe(false);
    expect(nameLength(" ภูมิ ")).toBe(4);
    expect(cleanName("ภูมิ").ok).toBe(true);
  });
});

describe("ปลายทางหลังล็อกอิน", () => {
  it("หน้าในเว็บเรา ใช้ตามนั้น", () => {
    expect(safeNext("/learn/heap/1-3")).toBe("/learn/heap/1-3");
    expect(safeNext("/learn/heap/1-3?x=1#a")).toBe("/learn/heap/1-3?x=1#a");
  });
  it("ที่อื่นหรือรูปแบบแปลก กลับไป /learn", () => {
    for (const bad of [null, undefined, "", "//evil.com", "/\\evil.com", "https://evil.com", "javascript:alert(1)", "heap", "/learn\n", "/a\\b"])
      expect(safeNext(bad), String(bad)).toBe("/learn");
  });
});

describe("พิมพ์ชื่อยืนยันการลบ", () => {
  it("ช่องว่างหัวท้ายไม่นับ แต่ชื่อต้องตรงทั้งหมด", () => {
    expect(confirmMatches(" ภู ", "ภู")).toBe(true);
    expect(confirmMatches("ภูม", "ภู")).toBe(false);
    expect(confirmMatches("", "ภู")).toBe(false);
  });
});
