export const THEME_KEY = "cn203-theme";
/** "1" = ผู้ใช้เปิดสวิตช์ลดการเคลื่อนไหว (นอกเหนือจาก prefers-reduced-motion ของเครื่อง) */
export const MOTION_KEY = "cn203-reduce-motion";

/** รันใน <head> ก่อนวาดหน้าแรก กันหน้าจอกะพริบขาวตอนเปิดโหมดมืด */
export const themeScript = `try{var t=localStorage.getItem("${THEME_KEY}"),m=localStorage.getItem("${MOTION_KEY}")}catch(e){}var h=document.documentElement.classList;h.toggle("dark",t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches);h.toggle("reduce-motion",m==="1")`;

export type ThemeMode = "light" | "dark" | "system";

const store = (k: string, v: string | null) => {
  try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* storage ถูกบล็อก: ใช้ได้แค่หน้านี้ */ }
};
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };

export function getThemeMode(): ThemeMode {
  const t = read(THEME_KEY);
  return t === "light" || t === "dark" ? t : "system";
}
// ปุ่มบน header กับหน้าตั้งค่าใช้ค่าเดียวกัน เปลี่ยนที่หนึ่งอีกที่เห็นทันที (ใช้กับ useSyncExternalStore)
const themeSubs = new Set<() => void>();
export const subscribeTheme = (f: () => void) => { themeSubs.add(f); return () => void themeSubs.delete(f); };
export function setThemeMode(mode: ThemeMode) {
  store(THEME_KEY, mode === "system" ? null : mode);
  document.documentElement.classList.toggle("dark", mode === "system" ? matchMedia("(prefers-color-scheme: dark)").matches : mode === "dark");
  themeSubs.forEach((f) => f());
}
export const getReduceMotion = () => read(MOTION_KEY) === "1";
export function setReduceMotion(on: boolean) {
  store(MOTION_KEY, on ? "1" : null);
  document.documentElement.classList.toggle("reduce-motion", on);
}
/** เครื่องขอลดการเคลื่อนไหว หรือผู้ใช้เปิดสวิตช์ในตั้งค่า */
export const motionReduced = () => document.documentElement.classList.contains("reduce-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
