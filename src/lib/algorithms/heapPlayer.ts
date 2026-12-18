import type { HeapState } from "./heap";
import type { Step } from "./step";

/** จังหวะเทียบ = step ที่ตัวนับการเปรียบเทียบเพิ่มขึ้น ไม่ดูจาก focus เพราะบรรทัด 11 ก็มีสอง focus แต่ไม่ได้เทียบ key */
export function isCompareStep(steps: Step<HeapState>[], k: number): boolean {
  return (steps[k].vars.comparisons as number) > (k > 0 ? (steps[k - 1].vars.comparisons as number) : 0);
}

/** หา node ใน subtree ใต้ i ที่เล็กกว่าลูก (ไม่ตรวจ i เอง เพราะ maxHeapify มีไว้แก้ตัว i) ชี้ลูกตัวที่ใหญ่กว่า */
export function findHeapViolation(a: number[], i: number, n: number): { node: number; child: number } | null {
  const inside = (d: number) => {
    for (; d > i; d = (d - 1) >> 1);
    return d === i;
  };
  for (let p = i + 1; 2 * p + 1 < n; p++) {
    if (!inside(p)) continue;
    const l = 2 * p + 1;
    const c = l + 1 < n && a[l + 1] > a[l] ? l + 1 : l;
    if (a[c] > a[p]) return { node: p, child: c };
  }
  return null;
}

export const MAX_NODES = 15; // ต้นไม้ 4 ชั้น ยังอ่านได้ในจอ 375px
export const MIN_VALUE = -99; // จำกัดเป็น 3 ตัวอักษรให้ node กว้างคงที่
export const MAX_VALUE = 999;

export type ParsedInput = { ok: true; a: number[]; i: number } | { ok: false; error: string };

export function parseHeapInput(text: string, iText: string): ParsedInput {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  if (parts.length === 0) return { ok: false, error: "ใส่ตัวเลขอย่างน้อย 1 ตัว คั่นด้วยคอมมาหรือเว้นวรรค" };
  if (parts.length > MAX_NODES) return { ok: false, error: `ใส่ได้ไม่เกิน ${MAX_NODES} ตัว ตอนนี้มี ${parts.length} ตัว` };
  const a = parts.map(Number);
  const bad = parts.find((_, k) => !Number.isInteger(a[k]));
  if (bad !== undefined) return { ok: false, error: `"${bad}" ไม่ใช่จำนวนเต็ม` };
  const out = a.findIndex((v) => v < MIN_VALUE || v > MAX_VALUE);
  if (out >= 0) return { ok: false, error: `${a[out]} อยู่นอกช่วง ${MIN_VALUE} ถึง ${MAX_VALUE}` };
  const i = iText.trim() === "" ? NaN : Number(iText);
  if (!Number.isInteger(i) || i < 0 || i >= a.length) return { ok: false, error: `i ต้องเป็นจำนวนเต็มตั้งแต่ 0 ถึง ${a.length - 1}` };
  return { ok: true, a, i };
}
