import { buildMaxHeap, heapSort, insert, maxHeapify, removeMax } from "./heap";
import type { HeapFn, HeapState } from "./heap";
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

/** arg: maxHeapify = i, insert = key ฟังก์ชันอื่นไม่ใช้ */
export function runHeap(fn: HeapFn, a: number[], arg = 0): Step<HeapState>[] {
  switch (fn) {
    case "maxHeapify": return maxHeapify(a, arg);
    case "buildMaxHeap": return buildMaxHeap(a);
    case "insert": return insert(a, arg);
    case "removeMax": return removeMax(a);
    case "heapSort": return heapSort(a);
  }
}

export type ParsedArgs = { ok: true; a: number[]; arg: number } | { ok: false; error: string; a?: number[]; bad?: number[] };

/** ตรวจ input ของตัวเล่นแต่ละฟังก์ชัน extra คือช่อง i (maxHeapify) หรือ key (insert) */
export function parseHeapArgs(fn: HeapFn, text: string, extra: string): ParsedArgs {
  if (fn === "maxHeapify") {
    const p = parseHeapInput(text, extra);
    if (!p.ok) return p;
    const v = findHeapViolation(p.a, p.i, p.a.length);
    if (!v) return { ok: true, a: p.a, arg: p.i };
    const [x, y] = [p.a[v.node], p.a[v.child]];
    return {
      ok: false,
      error: `ยังเริ่มไม่ได้ ใต้ index ${p.i} ยังไม่เป็น heap. index ${v.node} (ค่า ${x}) เล็กกว่าลูก index ${v.child} (ค่า ${y}). maxHeapify ซ่อมได้แค่ตัว i ลูกทั้งสองฝั่งของ i ต้องเป็น max-heap อยู่แล้ว`,
      a: p.a,
      bad: [v.node, v.child],
    };
  }
  // ที่เหลือใช้ parseHeapInput ตรวจ array โดยให้ i = 0 ที่เป็นแค่ที่ว่าง
  const p = parseHeapInput(text, "0");
  if (!p.ok) return p;
  let arg = 0;
  if (fn === "insert") {
    if (p.a.length >= MAX_NODES) return { ok: false, error: `insert เพิ่มอีก 1 ตัว array เดิมต้องไม่เกิน ${MAX_NODES - 1} ตัว` };
    const key = extra.trim() === "" ? NaN : Number(extra);
    if (!Number.isInteger(key) || key < MIN_VALUE || key > MAX_VALUE) return { ok: false, error: `ค่าที่จะ insert ต้องเป็นจำนวนเต็ม ${MIN_VALUE} ถึง ${MAX_VALUE}` };
    arg = key;
  }
  if (fn === "insert" || fn === "removeMax") {
    const v = findHeapViolation(p.a, -1, p.a.length);
    if (v) {
      return {
        ok: false,
        error: `${fn} ใช้กับ max-heap เท่านั้น. index ${v.node} (ค่า ${p.a[v.node]}) เล็กกว่าลูก index ${v.child} (ค่า ${p.a[v.child]})`,
        a: p.a,
        bad: [v.node, v.child],
      };
    }
  }
  return { ok: true, a: p.a, arg };
}

export type StepKind = "compare" | "skip" | "swap" | "shift" | "call" | "enter" | "stop" | "other";

/** จัดจังหวะของ step ให้ตัวเล่นใช้แยกสีและชิป ตัดสินจากตัวนับและตำแหน่งบรรทัดตามสไลด์ */
export function stepKind(steps: Step<HeapState>[], k: number): StepKind {
  const { code, line, depth, vars } = steps[k];
  if (isCompareStep(steps, k)) return "compare";
  if (code === "maxHeapify" && (line === 5 || line === 9)) return "skip";
  if ((code === "maxHeapify" && line === 13) || (code === "heapSort" && line === 3)) return "swap";
  if (code === "insert" && line === 4) return "shift";
  if (code === "maxHeapify" && line === 14) return "call";
  if (line === 0) return depth > 0 ? "call" : "enter";
  if ((code === "maxHeapify" && line === 11 && vars.largest === vars.i) || (code === "insert" && line === 7)) return "stop";
  return "other";
}

/** ตัวปัจจุบัน (เขียว) คือ i ของ maxHeapify/buildMaxHeap/heapSort และช่องว่าง p ของ insert ที่เหลือใน focus เป็นตัวที่เอามาเทียบหรือสลับด้วย (ชมพู) */
export function heapPink(fn: HeapFn, focus: number[], vars: Record<string, unknown>): number[] {
  const cur = fn === "insert" ? vars.p : vars.i;
  if (typeof cur !== "number") return focus.length > 1 ? focus.slice(1) : [];
  return focus.filter((f) => f !== cur);
}

