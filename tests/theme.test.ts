import { describe, expect, it } from "vitest";
import { MOTION_KEY, THEME_KEY, themeScript } from "@/lib/theme";

/** รัน themeScript กับ document ปลอม แล้วดูว่า html ได้ class อะไร */
function run(stored: Record<string, string>, systemDark: boolean) {
  const cls = new Set<string>();
  const document = { documentElement: { classList: { toggle: (c: string, on: boolean) => (on ? cls.add(c) : cls.delete(c)) } } };
  const localStorage = { getItem: (k: string) => stored[k] ?? null };
  const matchMedia = () => ({ matches: systemDark });
  new Function("document", "localStorage", "matchMedia", themeScript)(document, localStorage, matchMedia);
  return cls;
}

describe("themeScript", () => {
  it("เลือกมืดไว้ ได้มืดแม้เครื่องเป็นสว่าง", () => {
    expect(run({ [THEME_KEY]: "dark" }, false).has("dark")).toBe(true);
  });
  it("เลือกสว่างไว้ ได้สว่างแม้เครื่องเป็นมืด", () => {
    expect(run({ [THEME_KEY]: "light" }, true).has("dark")).toBe(false);
  });
  it("ไม่ได้เลือก ตามเครื่อง", () => {
    expect(run({}, true).has("dark")).toBe(true);
    expect(run({}, false).has("dark")).toBe(false);
  });
  it("เปิดลดการเคลื่อนไหวไว้ ได้ class reduce-motion", () => {
    expect(run({ [MOTION_KEY]: "1" }, false).has("reduce-motion")).toBe(true);
    expect(run({}, false).has("reduce-motion")).toBe(false);
  });
});
