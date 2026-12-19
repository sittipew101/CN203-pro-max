import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// สี ฟอนต์ ระยะ และความกว้างหน้าอยู่ใน src/app/globals.css ที่เดียว หน้าอื่นใช้ผ่าน token/utility
const files = (d: string): string[] => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? files(p) : /\.(tsx?|css)$/.test(f) ? [p] : []; });
const src = files("src").filter((f) => !f.endsWith("globals.css")).map((f) => [f, readFileSync(f, "utf8")] as const);

describe("design tokens", () => {
  it("ไม่มีรหัสสี hex นอก globals.css", () => {
    for (const [f, t] of src) expect(t.match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![\w-])/g) ?? [], f).toEqual([]);
  });
  it("ไม่ใส่ความกว้างหน้าเอง (max-w-3xl/5xl/6xl, px-5) ให้ใช้ shell, col-read, col-wide", () => {
    for (const [f, t] of src) expect(t.match(/\bmax-w-(3xl|4xl|5xl|6xl|7xl)\b/g) ?? [], f).toEqual([]);
  });
  it("ไม่มี token ของธีมพีชเดิม (accent, line, faint, title-outline)", () => {
    for (const [f, t] of src) expect(t.match(/\b(?:bg|text|border|fill|stroke|outline|divide|decoration|ring)(?:-[trblxy])?-(?:accent|on-accent|accent-soft|accent-text|line|faint)\b|title-outline|var\(--(?:accent|line|faint)\)/g) ?? [], f).toEqual([]);
  });
  it("การ์ดใช้ utility card ไม่เขียน rounded-2xl border bg-card ซ้ำ", () => {
    for (const [f, t] of src) expect(t.includes("rounded-2xl border-[1.5px] border-line bg-card"), f).toBe(false);
  });
});
