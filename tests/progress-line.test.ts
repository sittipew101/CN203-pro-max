import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ProgressLine, progressPct } from "@/components/ProgressLine";

describe("ProgressLine", () => {
  it("คำนวณ % และกันค่าหลุดช่วง", () => {
    expect(progressPct(0, 10)).toBe(0);
    expect(progressPct(2, 10)).toBe(20);
    expect(progressPct(12, 10)).toBe(100);
    expect(progressPct(-1, 10)).toBe(0);
    expect(progressPct(3, 0)).toBe(0);
  });
  it("0% ไม่มีเส้นเขียว และดอกจันอยู่ซ้ายสุดเป็นสีเทา", () => {
    const html = renderToStaticMarkup(createElement(ProgressLine, { value: 0, max: 8, label: "x" }));
    expect(html).not.toContain("bg-green");
    expect(html).toContain("text-ink-soft");
    expect(html).toContain("left:0%");
    expect(html).toContain('aria-valuenow="0"');
  });
  it("มีความคืบหน้าแล้วมีเส้นเขียวยาวตาม %", () => {
    const html = renderToStaticMarkup(createElement(ProgressLine, { value: 4, max: 8, label: "x" }));
    expect(html).toContain("width:50%");
    expect(html).toContain("text-green");
  });
});
