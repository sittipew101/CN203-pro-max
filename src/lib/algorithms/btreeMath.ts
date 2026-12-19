// สูตรของ B-tree ตามสไลด์หน้า 7, 10-11 และเฉลย Hw05 (minimum degree t, ความสูง h นับ root = 0)

/** จำนวน node สูงสุดที่ความสูง h: 1 + 2t + (2t)^2 + ... + (2t)^h */
export const maxNodes = (t: number, h: number): number => { let s = 0, p = 1; for (let i = 0; i <= h; i++) { s += p; p *= 2 * t; } return s; };
/** จำนวน key สูงสุดที่ความสูง h: ทุก node เต็ม (2t-1) key = (2t)^(h+1) - 1 (เฉลย Hw05 ข้อ 1) */
export const maxKeys = (t: number, h: number): number => maxNodes(t, h) * (2 * t - 1);
/** จำนวน key ต่ำสุดที่ความสูง h: root 1 key ที่เหลือ t-1 key = 2t^h - 1 (หน้า 10-11) */
export const minKeys = (t: number, h: number): number => (h === 0 ? 1 : 2 * t ** h - 1);
/** ความสูงมากสุดของ B-tree ที่เก็บ n key: h ≤ log_t((n+1)/2) (หน้า 11) หาด้วยจำนวนเต็ม ไม่ใช้ log ทศนิยม */
export function maxHeight(n: number, t: number): number {
  let h = 0;
  while (minKeys(t, h + 1) <= n) h++;
  return h;
}
