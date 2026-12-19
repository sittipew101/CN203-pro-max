import { countingSort, decisionBound, mergeBounds, mergeSort, partitionRun, quickSort, radixSort, quickWorst } from "../algorithms/sorting";
import { sortingCode } from "../algorithms/sortingCode";
import { rng, shuffle } from "./rng";

// โจทย์ทุกข้อคำนวณจากเอนจินใน sorting.ts ที่ทดสอบกับตัวอย่างสไลด์และเฉลย Hw09 แล้ว ไม่มีเฉลยเขียนมือ
// Hw10 ไม่มีไฟล์เฉลย ข้อแนว Hw10 จึงใช้ตัวเลขที่เอนจินคำนวณ ไม่ได้อ้างว่าตรงกับเฉลยของอาจารย์

export const SORT_KINDS = ["stable", "pivot-index", "partition-result", "cmp-count", "count-array", "order-lines", "do-it", "radix-pass", "exam-merge", "exam-lower", "exam-quick"] as const;
export type SKind = (typeof SORT_KINDS)[number];

interface Base { id: string; skill: string }
export interface Shown { label: string; cells: number[] }
export interface Choice extends Base { kind: "stable" | "pivot-index" | "partition-result" | "cmp-count" | "count-array" | "exam-merge" | "exam-lower" | "exam-quick"; source?: string; prompt: string; shown: Shown[]; options: string[]; answer: number; whys: string[] }
export interface Part { prompt: string; options: string[]; answer: number; whys: string[] }
export interface DoIt extends Base { kind: "do-it" | "radix-pass"; source?: string; prompt: string; shown: Shown[]; parts: Part[] }
export interface OrderLines extends Base { kind: "order-lines"; fn: "partition" | "quickSort" | "countingSort"; shuffled: string[]; sorted: string[] }
export type Question = Choice | DoIt | OrderLines;
export type Answer = { value: number } | { lines: string[] };
export interface Result { ok: boolean; why: string }

const same = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y);
interface Opt { text: string; why: string }
const pick = <T,>(r: () => number, a: readonly T[]) => a[Math.floor(r() * a.length)];
const nums = (a: number[]) => a.join(" ");
function distinct(r: () => number, n: number, lo: number, hi: number) {
  const s = new Set<number>();
  while (s.size < n) s.add(lo + Math.floor(r() * (hi - lo + 1)));
  return [...s];
}

/** เลือกคำตอบถูกหนึ่งตัวกับตัวลวงที่ไม่ซ้ำกัน 3 ตัว แล้วสลับ ทุกตัวเลือกมีเหตุผล (ขึ้นต้นด้วย ถูก/ไม่ใช่ ตอนสร้าง) */
function mk(r: () => number, ans: Opt, wrongs: Opt[]) {
  const seen = new Set([ans.text]);
  const ws: Opt[] = [];
  for (const w of shuffle(r, wrongs)) { if (!seen.has(w.text)) { seen.add(w.text); ws.push(w); } if (ws.length === 3) break; }
  if (ws.length < 3) throw new Error("ตัวเลือกไม่พอ");
  const all = shuffle(r, [ans, ...ws]);
  return { options: all.map((o) => o.text), answer: all.indexOf(ans), whys: all.map((o) => `${o === ans ? "ถูก" : "ไม่ใช่"} ${o.why}`) };
}
const numOpts = (r: () => number, ans: number, label: (v: number) => string, why: (v: number) => string, ansWhy: string, extra: number[]) =>
  mk(r, { text: label(ans), why: ansWhy }, [...extra, ans + 1, ans - 1, ans + 2, ans - 2].filter((v) => v >= 0 && v !== ans).map((v) => ({ text: label(v), why: why(v) })));

function stableSplit(keys: number[], x: number) {
  const body = keys.slice(0, -1);
  return [...body.filter((k) => k <= x), x, ...body.filter((k) => k > x)];
}
function partitionOptions(r: () => number, keys: number[]) {
  const x = keys.at(-1)!;
  const { arr } = partitionRun(keys);
  const mid = [...keys];
  { let i = -1; for (let j = 0; j < keys.length - 1; j++) if (mid[j] <= x) { i++; [mid[i], mid[j]] = [mid[j], mid[i]]; } }
  const cand: Opt[] = [
    { text: nums(keys), why: "คือ array เดิมก่อน partition ยังไม่ได้ทำอะไรเลย" },
    { text: nums(stableSplit(keys, x)), why: "เหมือนแยกสองฝั่งโดยรักษาลำดับเดิมในแต่ละฝั่ง แต่ partition ใช้ swap ซึ่งสลับลำดับ ต้องไล่ทีละ j ตามโค้ด" },
    { text: nums([...keys].sort((a, b) => a - b)), why: "partition ไม่ได้เรียงทั้ง array มันแค่แบ่งสองฝั่งรอบ pivot" },
    { text: nums(mid), why: "ยังไม่ได้ swap pivot เข้าตำแหน่ง i+1 (บรรทัดสุดท้ายของ partition)" },
    { text: nums([...arr].reverse()), why: "ลำดับสลับกลับหัว ไม่ได้มาจากขั้นตอนของ partition" },
    { text: nums([...arr.slice(1), arr[0]]), why: "เหมือนหมุน array ไปหนึ่งช่อง ไม่ได้มาจากขั้นตอนของ partition" },
    { text: nums([x, ...arr.filter((v) => v !== x)]), why: "pivot ถูกย้ายไปหน้าสุด แต่ partition ต้องวาง pivot ไว้ระหว่างสองฝั่ง ที่ index i+1" },
    { text: nums([arr[1], arr[0], ...arr.slice(2)]), why: "สลับสองตัวแรกของผลที่ถูก ไม่ตรงกับการ swap ตามโค้ด" },
  ];
  return mk(r, { text: nums(arr), why: `ผลของ partition: pivot ${x} อยู่ตำแหน่งที่ ${arr.indexOf(x)} ตัวที่ ≤ ${x} อยู่ซ้ายและที่เหลืออยู่ขวา` }, cand);
}

const STABLE = ["Bubble Sort", "Insertion Sort", "Mergesort"], UNSTABLE = ["Selection Sort", "Heapsort", "Quicksort"];
const DIGIT = ["หน่วย", "สิบ", "ร้อย"];

export function makeQuestion(kind: SKind, seed: number): Question {
  const r = rng(seed);
  const id = `${kind}:${seed}`;
  switch (kind) {
    case "stable": {
      const ask = r() < 0.5;
      const good = ask ? pick(r, STABLE) : pick(r, UNSTABLE);
      const bad = ask ? UNSTABLE : STABLE;
      const w = (n: string) => ({ text: n, why: `${n} ${ask ? "ไม่ stable" : "stable"} ตามตารางสไลด์หน้า 59` });
      const m = mk(r, { text: good, why: `${good} ${ask ? "stable" : "ไม่ stable"} ตามตารางสไลด์หน้า 59` }, bad.map(w));
      return { kind, id, skill: "sort-stable", source: "จากตารางสไลด์ Lec02A หน้า 59", prompt: `ข้อใด${ask ? "เป็น" : "ไม่เป็น"} stable sort`, shown: [], ...m };
    }
    case "pivot-index": {
      const n = 5 + Math.floor(r() * 3);
      const keys = distinct(r, n, 1, 30);
      const x = keys.at(-1)!;
      const q = keys.slice(0, -1).filter((k) => k <= x).length;
      const m = numOpts(r, q, String, (v) => `${v} ไม่ตรง ใน ${nums(keys.slice(0, -1))} มี ${q} ตัวที่ ≤ ${x} pivot จึงอยู่ index ${q}`, `มี ${q} ตัวที่ ≤ ${x} (ไม่นับ pivot) ถูกย้ายไปซ้าย pivot จึงไปอยู่ index ${q} และ partition คืน ${q}`, [n - 1, 0]);
      return { kind, id, skill: "sort-partition", prompt: `partition(A, 0, ${n - 1}) (pivot = ตัวท้าย) กับ A ข้างล่าง คืนค่า q เท่าไร`, shown: [{ label: "A", cells: keys }], ...m };
    }
    case "partition-result": {
      const n = 5 + Math.floor(r() * 3);
      const keys = distinct(r, n, 1, 30);
      return { kind, id, skill: "sort-partition", source: "ใช้ partition หน้า 34-35", prompt: `หลัง partition(A, 0, ${n - 1}) (pivot = ตัวท้าย) แล้ว A หน้าตาเป็นอย่างไร`, shown: [{ label: "A", cells: keys }], ...partitionOptions(r, keys) };
    }
    case "cmp-count": {
      const k = 3 + Math.floor(r() * 3);
      const pool = shuffle(r, distinct(r, 2 * k, 1, 40));
      const A = pool.slice(0, k).sort((a, b) => a - b), B = pool.slice(k).sort((a, b) => a - b);
      const s = mergeSort([...A, ...B]);
      const at = s.find((x) => x.code === "mergeSort" && x.line === 7 && x.depth === 0)!;
      const ans = (s.at(-1)!.vars.cmp as number) - (at.vars.cmp as number);
      const m = numOpts(r, ans, (v) => `${v} ครั้ง`, (v) => `${v} ไม่ตรง ไล่ตามโค้ด merge จะเทียบ ${ans} ครั้ง${v === 2 * k - 1 ? ` (${v} คือกรณีมากสุดของ ${k}+${k} ตัว แต่ input นี้ไม่สลับกันสุด)` : v === k ? ` (${v} คือกรณีน้อยสุด แต่ input นี้มีสลับกัน)` : ""}`, `เทียบ ${ans} ครั้งแล้วมีฝั่งหนึ่งหมด เหลืออีก ${2 * k - ans} ตัวต่อท้ายได้เลยโดยไม่ต้องเทียบ`, [k, 2 * k - 1]);
      return { kind, id, skill: "sort-merge", source: "ใช้ merge หน้า 11 (เทียบ A[p] < A[r] ครั้งละหนึ่งคู่)", prompt: `merge สอง array ที่เรียงแล้วนี้ (ซ้ายแล้วขวา) เป็น array เดียว เทียบ key กี่ครั้ง`, shown: [{ label: "ซ้าย", cells: A }, { label: "ขวา", cells: B }], ...m };
    }
    case "count-array": {
      const kk = 3 + Math.floor(r() * 3), n = 6 + Math.floor(r() * 3);
      const keys = Array.from({ length: n }, () => Math.floor(r() * (kk + 1)));
      const x = Math.floor(r() * (kk + 1));
      const cs = countingSort(keys, kk).find((s) => s.code === "countingSort" && s.line === 7)!.state.rows.find((q) => q.label === "C")!.cells as number[];
      const ans = cs[x];
      const eq = keys.filter((k) => k === x).length;
      const m = mk(r, { text: String(ans), why: `C[${x}] หลังบวกสะสม = จำนวนตัวที่ ≤ ${x} ใน A ซึ่งมี ${ans} ตัว` }, [
        { text: String(eq), why: `${eq} คือจำนวนตัวที่ เท่ากับ ${x} (C[${x}] ก่อนบวกสะสม) แต่ข้อนี้ถามหลังบวกสะสมแล้ว` },
        { text: String(x > 0 ? cs[x - 1] : n), why: x > 0 ? `${cs[x - 1]} คือ C[${x - 1}] ไม่ใช่ C[${x}]` : `${n} คือ n ไม่ใช่ C[0]` },
        { text: String(n), why: `${n} คือจำนวนตัวทั้งหมด จะเป็นค่านี้ก็ต่อเมื่อ x เป็น key มากสุด` },
        { text: String(ans + 1), why: `${ans + 1} มากเกินไป นับตัวที่ ≤ ${x} ใน A ใหม่ได้ ${ans}` },
        { text: String(Math.max(0, ans - 1)), why: `${Math.max(0, ans - 1)} น้อยเกินไป นับตัวที่ ≤ ${x} ใน A ใหม่ได้ ${ans}` },
        { text: String(ans + 2), why: `${ans + 2} มากเกินไป` },
      ]);
      return { kind, id, skill: "sort-linear", source: "ใช้ countingSort หน้า 15", prompt: `countingSort(A, B, k = ${kk}) หลังลูปที่บวกสะสม (C[i] = C[i] + C[i-1]) จบแล้ว C[${x}] เท่าไร`, shown: [{ label: "A", cells: keys }], ...m };
    }
    case "order-lines": {
      const fn = pick(r, ["partition", "quickSort", "countingSort"] as const);
      const sorted = sortingCode[fn].slice(1);
      let shuffled = shuffle(r, sorted);
      for (let t = 0; t < 20 && same(shuffled, sorted); t++) shuffled = shuffle(r, sorted);
      return { kind, id, skill: "sort-code", fn, shuffled, sorted };
    }
    case "do-it": {
      const n = 6;
      const keys = distinct(r, n, 1, 30);
      const x = keys.at(-1)!;
      const { arr, q } = partitionRun(keys);
      const le = keys.slice(0, -1).filter((k) => k <= x).length;
      const p1 = numOpts(r, le, String, (v) => `${v} ไม่ตรง นับตัวที่ ≤ ${x} ใน ${nums(keys.slice(0, -1))} ได้ ${le}`, `ใน ${nums(keys.slice(0, -1))} มี ${le} ตัวที่ ≤ ${x} (pivot)`, [0, n - 1]);
      const p2 = partitionOptions(r, keys);
      const call = (a: number, b: number) => `A[${a}..${b}]`;
      const ranges = mk(r, { text: `${call(0, q - 1)} กับ ${call(q + 1, n - 1)}`, why: `quickSort(A, 0, q−1) กับ quickSort(A, q+1, ${n - 1}) เมื่อ q = ${q} (pivot อยู่ที่ q แล้ว ไม่ต้องเรียงอีก)${q === 0 || q === n - 1 ? " ช่วงที่ว่างจบทันที" : ""}` }, [
        { text: `${call(0, q)} กับ ${call(q + 1, n - 1)}`, why: "pivot อยู่ในตำแหน่งสุดท้ายแล้ว ไม่ต้องรวมไว้ในช่วงที่เรียกต่อ (โค้ดใช้ q−1)" },
        { text: `${call(0, q - 1)} กับ ${call(q, n - 1)}`, why: "ฝั่งขวาเริ่มที่ q+1 ไม่ใช่ q เพราะ index q คือ pivot" },
        { text: `${call(0, q)} กับ ${call(q, n - 1)}`, why: "ทั้งสองช่วงรวม pivot ซึ่งอยู่ที่ที่ถูกแล้ว" },
        { text: `${call(0, n - 1)} อีกครั้ง`, why: "ถ้าเรียกช่วงเดิมซ้ำจะไม่จบ ต้องแบ่งรอบ pivot" },
        { text: `${call(0, q - 2)} กับ ${call(q + 2, n - 1)}`, why: "ข้ามตัวที่อยู่ติด pivot ไปโดยไม่เหตุผล" },
      ]);
      return { kind, id, skill: "sort-partition", prompt: `ไล่ quickSort(A, 0, ${n - 1}) กับ A นี้ทีละส่วน (pivot = ตัวท้าย)`, shown: [{ label: "A", cells: keys }], parts: [
        { prompt: `ในลูป for ของ partition มีกี่ตัวที่ A[j] ≤ x (x = ${x})`, ...p1 },
        { prompt: "หลัง partition จบ A เป็นอย่างไร", ...p2 },
        { prompt: `partition คืน q = ${arr.indexOf(x)} หลังจากนั้น quickSort เรียกซ้ำกับช่วงไหนบ้าง`, ...ranges },
      ] };
    }
    case "radix-pass": {
      const keys = distinct(r, 5, 100, 999);
      const steps = radixSort(keys, 3, 10);
      const after = (i: number) => steps.find((s) => s.code === "radixSort" && s.line === 2 && s.vars.i === i)!.state.rows[0].cells as number[];
      const dig = (v: number, i: number) => Math.floor(v / 10 ** i) % 10;
      const prev = (i: number) => (i === 0 ? keys : after(i - 1));
      const parts: Part[] = [0, 1, 2].map((i) => {
        const ans = after(i);
        const byDigit = (j: number, base: number[]) => base.map((v, x) => ({ v, x })).sort((a, b) => dig(a.v, j) - dig(b.v, j) || a.x - b.x).map((e) => e.v);
        const tieRev = prev(i).map((v, x) => ({ v, x })).sort((a, b) => dig(a.v, i) - dig(b.v, i) || b.x - a.x).map((e) => e.v);
        const cand: Opt[] = [
          { text: nums(prev(i)), why: `${i === 0 ? "คือลำดับเดิม" : "คือลำดับหลังรอบก่อน"} ยังไม่ได้เรียงตามหลัก${DIGIT[i]}` },
          { text: nums(tieRev), why: `เรียงตามหลัก${DIGIT[i]}ถูก แต่ตัวที่หลักนี้เท่ากันสลับลำดับ ต้องใช้ stable sort ตัวที่หลักเท่ากันคงลำดับจากรอบก่อน` },
          { text: nums([...keys].sort((a, b) => a - b)), why: i === 2 ? "" : `นั่นคือเรียงทั้งตัวเลข แต่รอบนี้เรียงตามหลัก${DIGIT[i]}หลักเดียว` },
          { text: nums(byDigit((i + 1) % 3, prev(i))), why: `เรียงผิดหลัก รอบนี้ต้องดูหลัก${DIGIT[i]}` },
          { text: nums(byDigit((i + 2) % 3, prev(i))), why: `เรียงผิดหลัก รอบนี้ต้องดูหลัก${DIGIT[i]}` },
          { text: nums([...ans].reverse()), why: "ลำดับกลับหัว ไม่ได้มาจากการเรียงจากน้อยไปมาก" },
          { text: nums([...prev(i)].reverse()), why: "คือลำดับก่อนรอบนี้กลับหัว ไม่ได้มาจากการเรียงตามหลัก" },
          { text: nums([ans[1], ans[0], ...ans.slice(2)]), why: `สลับสองตัวแรกของผลที่ถูก ไม่ตรงกับการเรียงตามหลัก${DIGIT[i]}` },
          { text: nums([...ans.slice(1), ans[0]]), why: "เหมือนหมุนผลที่ถูกไปหนึ่งช่อง ไม่ได้มาจากการเรียงตามหลัก" },
        ].filter((o) => o.why);
        return { prompt: `หลังรอบที่ ${i + 1} (เรียงตามหลัก${DIGIT[i]}ด้วย stable sort) ลำดับเป็นอย่างไร`, ...mk(r, { text: nums(ans), why: `เรียงตามหลัก${DIGIT[i]}แล้ว ตัวที่หลักนี้เท่ากันคงลำดับจากรอบก่อน${i === 2 ? " รอบสุดท้ายจึงได้ลำดับเรียงเต็ม" : ""}` }, cand) };
      });
      return { kind, id, skill: "sort-linear", source: "ใช้ radix sort หน้า 19-20 (หลัก 0 = หลักน้อยสุด)", prompt: "radix sort ฐาน 10 สามหลักกับ array นี้ บอกลำดับหลังแต่ละรอบ", shown: [{ label: "A", cells: keys }], parts };
    }
    case "exam-merge": {
      if (r() < 0.5) {
        const n = 3 + Math.floor(r() * 10);
        const max = r() < 0.5;
        const [lo, hi] = mergeBounds(n);
        const ans = max ? hi : lo;
        const m = numOpts(r, ans, (v) => `${v} ครั้ง`, (v) => (v === (max ? lo : hi) ? `${v} คือกรณี${max ? "น้อยสุด" : "มากสุด"} ไม่ใช่ที่ถาม` : `${v} ไม่ตรง รวมการเทียบของทุก merge ในทุกชั้นได้ ${ans}`), `รวมทุก merge ทุกชั้น (merge สองซีกขนาด a กับ b เทียบ ${max ? "a + b − 1" : "min(a, b)"} ครั้ง) ได้ ${ans}`, [lo, hi, n - 1]);
        return { kind, id, skill: "sort-merge", source: "แนว Hw09 ข้อ 1 (กลางภาคปี 54)", prompt: `เรียง A ที่มี ${n} ตัวด้วย mergeSort(A, 0, ${n - 1}) ในช่วงที่ algorithm ทำงาน จำนวนครั้งของการเปรียบเทียบข้อมูล ${max ? "มากที่สุด" : "น้อยที่สุด"} เท่าที่เป็นไปได้คือกี่ครั้ง`, shown: [], ...m };
      }
      const k = 3 + Math.floor(r() * 7);
      const max = r() < 0.5;
      const ans = max ? 2 * k - 1 : k;
      const m = numOpts(r, ans, (v) => `${v} ครั้ง`, (v) => (v === (max ? k : 2 * k - 1) ? `${v} คือกรณี${max ? "น้อยสุด" : "มากสุด"} ไม่ใช่ที่ถาม` : v === 2 * k ? `${v} = 2k เทียบได้ไม่ถึง เพราะตัวสุดท้ายที่เหลือตัวเดียวไม่ต้องเทียบ` : `${v} ไม่ตรงกับ ${max ? "2k − 1" : "k"} เมื่อ k = ${k}`), max ? `ตัวเทียบสลับกันไปมาทุกครั้ง จึงเทียบได้ 2k − 1 = ${2 * k - 1} ครั้ง (ตัวสุดท้ายเหลือตัวเดียวไม่ต้องเทียบ)` : `ทุกตัวของ array หนึ่งน้อยกว่าอีก array ทั้งหมด จึงเทียบแค่ k = ${k} ครั้งแล้ว array นั้นหมด`, [k, 2 * k - 1, 2 * k]);
      return { kind, id, skill: "sort-merge", source: "แนว Hw09 ข้อ 2 (กลางภาคปี 55)", prompt: `Merge Sorted Array สองชุด ชุดละ k = ${k} ตัวให้เป็นชุดเดียว จำนวนครั้งของการเปรียบเทียบข้อมูล${max ? "มากที่สุด" : "น้อยที่สุด"}เท่าที่เป็นไปได้คือกี่ครั้ง`, shown: [], ...m };
    }
    case "exam-lower": {
      const n = 3 + Math.floor(r() * 7);
      const ans = decisionBound(n);
      const fl = Math.floor(Math.log2([...Array(n)].reduce((a, _, i) => a * (i + 1), 1)));
      const m = mk(r, { text: `${ans} ครั้ง`, why: `decision tree ต้องมี ${n}! leaf สูง h ต้อง 2^h ≥ ${n}! จึง h ≥ ⌈log₂ ${n}!⌉ = ${ans}` }, [
        { text: `${n - 1} ครั้ง`, why: `${n - 1} ต่ำเกินไป ขอบล่างของ comparison sort คือ ⌈log₂ n!⌉ ซึ่งเมื่อ n = ${n} ได้ ${ans}` },
        { text: `${n} ครั้ง`, why: `${n} ไม่ใช่ขอบล่าง ขอบล่างคือ ⌈log₂ ${n}!⌉ = ${ans}` },
        { text: `${fl} ครั้ง`, why: `ต้องปัดขึ้น ความสูงของ tree เป็นจำนวนเต็มที่ต้องไม่น้อยกว่า log₂ n! (ได้ ${ans} ไม่ใช่ ${fl})` },
        { text: `${ans + 1} ครั้ง`, why: `${ans + 1} มากกว่าที่จำเป็น ขอบล่างคือ ${ans}` },
        { text: `${ans + 2} ครั้ง`, why: `${ans + 2} มากกว่าที่จำเป็น ขอบล่างคือ ${ans}` },
        { text: `${Math.max(1, ans - 1)} ครั้ง`, why: `${Math.max(1, ans - 1)} น้อยเกินไป tree สูงเท่านี้มี leaf ไม่พอสำหรับ ${n}! ลำดับ` },
      ]);
      return { kind, id, skill: "sort-bound", source: "จากบทพิสูจน์ Lec02B หน้า 7-8", prompt: `comparison sort ใด ๆ ที่เรียง ${n} ตัว ใน worst case ต้องเทียบ key อย่างน้อยกี่ครั้ง (ตอบจำนวนเต็มที่น้อยที่สุดที่ไม่ขัดกับ decision tree)`, shown: [], ...m };
    }
    case "exam-quick": {
      const n = 5 + Math.floor(r() * 5);
      const equal = r() < 0.5;
      const keys = equal ? Array(n).fill(1 + Math.floor(r() * 9)) : Array.from({ length: n }, (_, i) => i + 1);
      const ans = quickSort(keys).at(-1)!.vars.cmp as number;
      const w = quickWorst(n);
      const why = equal
        ? `ทุกตัว ≤ pivot (ใช้ ≤) จึงถูกย้ายไปฝั่งซ้ายหมด ฝั่งขวาว่างทุกรอบ ได้ ${n - 1} + ... + 1 = n(n−1)/2 = ${ans}`
        : `input เรียงอยู่แล้ว pivot ตัวท้ายเป็นตัวมากสุดทุกรอบ ฝั่งขวาว่าง ได้ ${n - 1} + ... + 1 = n(n−1)/2 = ${ans}`;
      const m = numOpts(r, ans, (v) => `${v} ครั้ง`, (v) => `${v} ไม่ตรง ${v === n - 1 ? "(n−1 คือการเทียบของ partition รอบแรกรอบเดียว)" : v === Math.floor(n * Math.log2(n)) ? "(n log₂ n เป็นของกรณีแบ่งสมดุล แต่กรณีนี้แบ่งไม่สมดุลเลย)" : `ที่ถูกคือ ${ans}`}`, why, [n - 1, Math.floor(n * Math.log2(n)), n * n, w]);
      return { kind, id, skill: "sort-exam", source: "แนวข้อสอบ worst case ของ quicksort (Hw10 ไม่มีไฟล์เฉลย ตัวเลขคำนวณจากเอนจินของเรา)", prompt: `quickSort(A, 0, ${n - 1}) ใช้ partition หน้า 34-35 (pivot = A[r], เงื่อนไข A[j] <= x) กับ A ข้างล่าง เทียบ A[j] กับ pivot รวมทั้งหมดกี่ครั้ง`, shown: [{ label: "A", cells: keys }], ...m };
    }
  }
}

export function check(q: Question, a: Answer): Result {
  if (q.kind === "order-lines") {
    const lines = "lines" in a ? a.lines : [];
    const ok = same(lines.map((l) => l.trim()), q.sorted.map((l) => l.trim()));
    const i = lines.findIndex((l, x) => l.trim() !== q.sorted[x].trim());
    return { ok, why: ok ? "เรียงถูก" : `ลำดับที่ ${i + 1} ควรเป็น "${q.sorted[i].trim()}" แต่ใส่ "${(lines[i] ?? "").trim()}"` };
  }
  if ("parts" in q) return { ok: false, why: "ตอบทีละส่วน ใช้ checkPart" };
  const v = "value" in a ? a.value : -1;
  return { ok: v === q.answer, why: q.whys[v] ?? "" };
}
export function checkPart(q: DoIt, i: number, v: number): Result {
  const p = q.parts[i];
  return { ok: v === p.answer, why: p.whys[v] || (v === p.answer ? "ถูก" : "ไม่ใช่") };
}

export const SKILL_KINDS: Record<string, SKind[]> = {
  "sort-stable": ["stable"], "sort-partition": ["pivot-index", "partition-result", "do-it"], "sort-merge": ["cmp-count", "exam-merge"],
  "sort-linear": ["count-array", "radix-pass"], "sort-code": ["order-lines"], "sort-bound": ["exam-lower"], "sort-exam": ["exam-quick"], "sort-concepts": ["stable"],
};
export const SKILL_LABEL: Record<string, string> = {
  "sort-stable": "stable sort", "sort-partition": "partition ของ quicksort", "sort-merge": "นับการเทียบของ merge/mergesort", "sort-linear": "counting และ radix sort",
  "sort-code": "ลำดับขั้นตอนของโค้ด", "sort-bound": "ขอบล่างของ comparison sort", "sort-exam": "โจทย์แนวข้อสอบ", "sort-concepts": "แนวคิดการเรียง",
};
